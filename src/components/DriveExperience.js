import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  PerformanceMonitor,
  PerspectiveCamera,
  Sky,
  Text,
  useCursor,
  useGLTF,
} from "@react-three/drei";
import { useNavigate } from "react-router-dom";
import * as THREE from "three";
import { buildJourneyScene, getJourneySignCopy } from "../data/journeyData";

const publicAssetBase = process.env.PUBLIC_URL || "";
const resolvePublicAssetPath = (assetPath) => `${publicAssetBase}${assetPath}`;
// Meshopt-compressed models with WebP textures (no Draco decoder needed).
const cityModelPath = resolvePublicAssetPath("/models/city-v2.glb.txt");
const carModelPath = resolvePublicAssetPath("/models/car-v2.glb.txt");
const environmentFiles = [
  "/textures/env/px.svg",
  "/textures/env/nx.svg",
  "/textures/env/py.svg",
  "/textures/env/ny.svg",
  "/textures/env/pz.svg",
  "/textures/env/nz.svg",
].map(resolvePublicAssetPath);
const textFontPath = resolvePublicAssetPath(
  "/fonts/franklin-gothic-regular.ttf",
);
const idleRenderTimeoutMs = 4000;
const cityBasePosition = [0, 0, -80];
const cityRotation = [0, -Math.PI / 2, 0];
const cityScale = 0.7;
const carRotation = [0, Math.PI, 0];
const carScale = 0.004;
const environmentIntensity = 1.15;
const collisionFrontZ = -0.14;
const cardDepth = 0.2;
const hitStopDurationMs = 82;
const fadeOutDurationMs = 280;
const explosionLifetime = 1.65;
const dustLifetime = 0.48;
const rebuildLifetime = 0.82;
const collisionReleaseMargin = 0.26;
const signalLeadDistance = 0.08;
const visibleSceneFrontZ = 18;
const visibleSceneBackZ = -132;
const smallCityDetailRadius = 0.18;

function createLambertCityMaterial(material) {
  const lambertMaterial = new THREE.MeshLambertMaterial({
    color: material.color ? material.color.clone() : new THREE.Color("#ffffff"),
    map: material.map || null,
    transparent: Boolean(material.transparent),
    opacity: typeof material.opacity === "number" ? material.opacity : 1,
    side: material.side,
  });

  if ("alphaTest" in material) {
    lambertMaterial.alphaTest = material.alphaTest;
  }

  return lambertMaterial;
}

const unitBoxGeometry = new THREE.BoxGeometry(1, 1, 1);
const unitPlaneGeometry = new THREE.PlaneGeometry(1, 1);
const unitPoleGeometry = new THREE.CylinderGeometry(0.08, 0.08, 1, 8);
const unitLampGeometry = new THREE.SphereGeometry(1, 10, 8);

// Flat or extruded rounded rectangles for the sign panels, centred on the
// origin (extruded ones span z = -depth/2 .. depth/2). Cached by size.
const roundedPanelGeometryCache = new Map();

function getRoundedPanelGeometry(width, height, radius, depth = 0) {
  const key = [width, height, radius, depth].map((v) => v.toFixed(3)).join("|");
  const cached = roundedPanelGeometryCache.get(key);

  if (cached) {
    return cached;
  }

  const r = Math.min(radius, width / 2, height / 2);
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.absarc(x + width - r, y + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - r);
  shape.absarc(x + width - r, y + height - r, r, 0, Math.PI / 2, false);
  shape.lineTo(x + r, y + height);
  shape.absarc(x + r, y + height - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);

  const geometry =
    depth > 0
      ? new THREE.ExtrudeGeometry(shape, {
          depth,
          bevelEnabled: false,
          curveSegments: 8,
        })
      : new THREE.ShapeGeometry(shape, 8);

  if (depth > 0) {
    geometry.translate(0, 0, -depth / 2);
  }

  roundedPanelGeometryCache.set(key, geometry);
  return geometry;
}

function AdaptiveMaterial({
  simplified,
  color,
  roughness = 0.5,
  metalness = 0.1,
  transparent = false,
  opacity = 1,
}) {
  if (simplified) {
    return (
      <meshLambertMaterial
        color={color}
        transparent={transparent}
        opacity={opacity}
      />
    );
  }

  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      transparent={transparent}
      opacity={opacity}
    />
  );
}

function detectSceneProfile() {
  if (typeof window === "undefined") {
    return {
      isMobileViewport: false,
      qualityTier: 0,
    };
  }

  const width = window.innerWidth;
  const deviceMemory = window.navigator?.deviceMemory;
  const hardwareConcurrency = window.navigator?.hardwareConcurrency;
  const isMobileViewport = width < 640;
  const hasConstrainedHardware =
    (typeof deviceMemory === "number" && deviceMemory <= 4) ||
    (typeof hardwareConcurrency === "number" && hardwareConcurrency <= 4);

  return {
    isMobileViewport,
    qualityTier: isMobileViewport ? 2 : hasConstrainedHardware ? 1 : 0,
  };
}

const desktopCardLayout = {
  scale: 1,
  xOffsetMultiplier: 0,
  yOffset: 0,
  width: 4.5,
  height: 3.05,
  accentBarY: 1.68,
  accentBarWidth: 4.5,
  footerStripY: -1.12,
  footerStripWidth: 4.08,
  sideRuleX: -2.18,
  sideRuleHeight: 3.05,
  yearPosition: [-1.48, 0.82, 0.12],
  titlePosition: [-1.48, 0.28, 0.12],
  detailPosition: [-1.48, -0.52, 0.12],
  yearFontSize: 0.34,
  titleFontSize: 0.27,
  detailFontSize: 0.18,
  maxWidth: 3.3,
  cameraPosition: [0, 3.6, 10],
  cameraFov: 40,
};
const mobileCardLayout = {
  scale: 0.74,
  xOffsetMultiplier: 0,
  yOffset: -0.22,
  width: 4.1,
  height: 3.25,
  accentBarY: 1.78,
  accentBarWidth: 4.1,
  footerStripY: -1.18,
  footerStripWidth: 3.64,
  sideRuleX: -1.98,
  sideRuleHeight: 3.25,
  yearPosition: [-1.34, 0.92, 0.12],
  titlePosition: [-1.34, 0.34, 0.12],
  detailPosition: [-1.34, -0.56, 0.12],
  yearFontSize: 0.34,
  titleFontSize: 0.26,
  detailFontSize: 0.18,
  maxWidth: 2.95,
  cameraPosition: [0, 3.6, 10],
  cameraFov: 40,
};
const atmosphereVertexShader = `
  varying vec3 vWorldPosition;

  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const atmosphereFragmentShader = `
  uniform vec3 topColor;
  uniform vec3 horizonColor;
  uniform vec3 bottomColor;

  varying vec3 vWorldPosition;

  void main() {
    float heightMix = clamp(normalize(vWorldPosition).y * 0.5 + 0.5, 0.0, 1.0);
    vec3 lowerBlend = mix(bottomColor, horizonColor, smoothstep(0.0, 0.45, heightMix));
    vec3 finalColor = mix(lowerBlend, topColor, smoothstep(0.42, 1.0, heightMix));
    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function hashString(input) {
  let hash = 2166136261;

  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createSeededRandom(seed) {
  let current = seed || 1;

  return () => {
    current = (1664525 * current + 1013904223) >>> 0;
    return current / 4294967296;
  };
}

function randomBetweenWithSource(randomSource, min, max) {
  return min + randomSource() * (max - min);
}

function easeOutCubic(value) {
  return 1 - (1 - value) ** 3;
}

function clamp01(value) {
  return Math.min(Math.max(value, 0), 1);
}

function resolveMilestonePosition(milestone, layout) {
  return [
    milestone.position[0] * layout.xOffsetMultiplier,
    milestone.position[1] + layout.yOffset,
    milestone.position[2],
  ];
}

function sampleFragmentColor(milestone, layout, localX, localY) {
  const backgroundColor = new THREE.Color("#0d5e99");
  const accentColor = new THREE.Color(milestone.accent);
  const sandColor = new THREE.Color("#f9fbff");
  const textColor = new THREE.Color("#e5f2ff");
  const footerColor = accentColor.clone().lerp(backgroundColor, 0.12);
  const topEdge = layout.height * 0.5;
  const bottomEdge = -layout.height * 0.5;

  if (localY > topEdge - 0.2) {
    return accentColor;
  }

  if (localY < bottomEdge + 0.32) {
    return footerColor;
  }

  if (localX < -layout.width * 0.5 + 0.3) {
    return sandColor;
  }

  if (
    localY > layout.yearPosition[1] - 0.14 &&
    localY < layout.yearPosition[1] + 0.16 &&
    localX > layout.yearPosition[0] - 0.15
  ) {
    return accentColor;
  }

  if (
    localY > layout.titlePosition[1] - 0.14 &&
    localY < layout.titlePosition[1] + 0.14 &&
    localX > layout.titlePosition[0] - 0.15
  ) {
    return sandColor;
  }

  if (
    localY > layout.detailPosition[1] - 0.34 &&
    localY < layout.detailPosition[1] + 0.22 &&
    localX > layout.detailPosition[0] - 0.15
  ) {
    return textColor;
  }

  return backgroundColor;
}

const fragmentGridByDetail = [
  { columns: 14, rows: 10 },
  { columns: 10, rows: 7 },
  { columns: 8, rows: 5 },
];

function createFragmentBlueprints(
  milestone,
  layout,
  randomSource = Math.random,
  detailLevel = 0,
) {
  const grid = fragmentGridByDetail[Math.min(Math.max(detailLevel, 0), 2)];
  const columns = grid.columns;
  const rows = grid.rows;
  const usableWidth = layout.width - 0.22;
  const usableHeight = layout.height - 0.18;
  const cellWidth = usableWidth / columns;
  const cellHeight = usableHeight / rows;

  return Array.from({ length: columns * rows }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const localX =
      -usableWidth / 2 +
      cellWidth * (column + 0.5) +
      randomBetweenWithSource(
        randomSource,
        -cellWidth * 0.18,
        cellWidth * 0.18,
      );
    const localY =
      usableHeight / 2 -
      cellHeight * (row + 0.5) +
      randomBetweenWithSource(
        randomSource,
        -cellHeight * 0.18,
        cellHeight * 0.18,
      );
    const outward = new THREE.Vector3(
      localX * 0.45 + randomBetweenWithSource(randomSource, -0.55, 0.55),
      localY * 0.38 + randomBetweenWithSource(randomSource, 0.35, 1.35),
      randomBetweenWithSource(randomSource, 2.6, 6.8),
    ).normalize();
    const speed = randomBetweenWithSource(randomSource, 2.8, 8.4);

    return {
      initialPosition: new THREE.Vector3(
        localX,
        localY,
        randomBetweenWithSource(randomSource, -0.04, 0.08),
      ),
      velocity: outward.multiplyScalar(speed),
      rotation: new THREE.Euler(
        randomBetweenWithSource(randomSource, -0.4, 0.4),
        randomBetweenWithSource(randomSource, -0.4, 0.4),
        randomBetweenWithSource(randomSource, -0.4, 0.4),
      ),
      angularVelocity: new THREE.Vector3(
        randomBetweenWithSource(randomSource, -6.4, 6.4),
        randomBetweenWithSource(randomSource, -6.4, 6.4),
        randomBetweenWithSource(randomSource, -6.4, 6.4),
      ),
      size: new THREE.Vector3(
        Math.max(
          cellWidth * randomBetweenWithSource(randomSource, 0.72, 1.08),
          0.12,
        ),
        Math.max(
          cellHeight * randomBetweenWithSource(randomSource, 0.72, 1.08),
          0.12,
        ),
        randomBetweenWithSource(randomSource, 0.08, 0.18),
      ),
      color: sampleFragmentColor(milestone, layout, localX, localY),
    };
  });
}

function createDustBlueprints(detailLevel = 0) {
  const count = detailLevel >= 2 ? 12 : detailLevel === 1 ? 20 : 32;

  return Array.from({ length: count }, () => ({
    initialPosition: new THREE.Vector3(
      randomBetween(-0.35, 0.35),
      randomBetween(-0.25, 0.35),
      randomBetween(0.02, 0.2),
    ),
    velocity: new THREE.Vector3(
      randomBetween(-1.1, 1.1),
      randomBetween(0.3, 1.4),
      randomBetween(1.3, 3.1),
    ),
  }));
}

function createRebuildFragmentBlueprints(milestone, layout, detailLevel = 0) {
  const randomSource = createSeededRandom(
    hashString(`${milestone.id}-rebuild`),
  );
  const baseFragments = createFragmentBlueprints(
    milestone,
    layout,
    createSeededRandom(hashString(`${milestone.id}-shatter`)),
    detailLevel,
  );

  return baseFragments.map((fragment) => {
    const scatterPosition = fragment.initialPosition
      .clone()
      .addScaledVector(
        fragment.velocity,
        randomBetweenWithSource(randomSource, 0.42, 0.72),
      )
      .add(
        new THREE.Vector3(
          randomBetweenWithSource(randomSource, -0.28, 0.28),
          randomBetweenWithSource(randomSource, -1.1, -0.18),
          randomBetweenWithSource(randomSource, 0.8, 1.7),
        ),
      );

    return {
      ...fragment,
      scatterPosition,
      scatterRotation: new THREE.Euler(
        fragment.rotation.x + randomBetweenWithSource(randomSource, -2.4, 2.4),
        fragment.rotation.y + randomBetweenWithSource(randomSource, -2.4, 2.4),
        fragment.rotation.z + randomBetweenWithSource(randomSource, -2.4, 2.4),
      ),
    };
  });
}

function MilestoneCard({
  milestone,
  isActive,
  isHovered,
  onHover,
  onSelect,
  layout,
  opacity = 1,
  positionOverride,
  interactive = true,
  detailLevel = 0,
}) {
  useCursor(isHovered);
  const simplified = detailLevel >= 1;
  const minimal = detailLevel >= 2;
  const cardLift = isActive ? 0.2 : 0;
  const resolvedPosition =
    positionOverride || resolveMilestonePosition(milestone, layout);
  const isTransparent = opacity < 0.999;
  const sign = getJourneySignCopy(milestone);
  const signBlue = isActive ? "#0d70b8" : "#0a5a96";
  const signFrame = "#e9eef4";
  const signStroke = "#f8fbff";
  const postColor = "#b5b5bb";
  const accent = milestone.accent || "#f0d6a4";
  const topPanelHeight = layout.height * 0.72;
  const lowerPanelHeight = layout.height * 0.24;
  const lowerPanelWidth = layout.width * 0.8;
  const topPanelY = 0.58 + cardLift;
  const lowerPanelY = -1.08 + cardLift;
  const poleHeight = layout.height * 1.9;
  const poleY = -1.36 + cardLift;
  const poleOffset = layout.width * 0.28;
  const postCapY = topPanelY + topPanelHeight * 0.5 + 0.18;
  const postBaseY = poleY - poleHeight * 0.5 + 0.22;
  // Everything on the face is centred on x = 0 and laid out from the panel
  // centre, so the copy stays balanced whatever its length.
  const faceZ = 0.1;
  const textZ = faceZ + 0.03;
  const strokeInset = 0.12;
  const textWidth = layout.width - 0.8;
  const badgeY = topPanelY + topPanelHeight * 0.3;
  const titleY = topPanelY + topPanelHeight * 0.06;
  const dividerY = topPanelY - topPanelHeight * 0.1;
  const taglineY = topPanelY - topPanelHeight * 0.27;
  const badgeWidth = Math.max(0.9, String(milestone.year).length * 0.19 + 0.42);
  const badgeHeight = 0.38;
  // Titles stay on one line: shrink long ones instead of wrapping.
  const titleFontSize = Math.min(
    layout.titleFontSize * 1.18,
    textWidth / (Math.max(sign.title.length, 1) * 0.5),
  );
  const panelMaterialProps = {
    transparent: isTransparent,
    opacity,
  };
  const PanelMaterial = simplified
    ? "meshBasicMaterial"
    : "meshStandardMaterial";
  const litProps = simplified ? {} : { roughness: 0.48, metalness: 0.1 };

  return (
    <group
      position={resolvedPosition}
      scale={isActive ? layout.scale * 1.08 : layout.scale}
      onClick={interactive ? onSelect : undefined}
      onPointerOver={interactive ? onHover(true) : undefined}
      onPointerOut={interactive ? onHover(false) : undefined}
    >
      <mesh
        geometry={unitPoleGeometry}
        position={[-poleOffset, poleY, -0.18]}
        scale={[1, poleHeight, 1]}
      >
        <AdaptiveMaterial
          simplified={simplified}
          color={postColor}
          roughness={0.4}
          metalness={0.62}
        />
      </mesh>

      <mesh
        geometry={unitPoleGeometry}
        position={[poleOffset, poleY, -0.18]}
        scale={[1, poleHeight, 1]}
      >
        <AdaptiveMaterial
          simplified={simplified}
          color={postColor}
          roughness={0.4}
          metalness={0.62}
        />
      </mesh>

      {!minimal ? (
        <>
          <mesh
            geometry={unitBoxGeometry}
            position={[-poleOffset, postCapY, -0.16]}
            scale={[0.34, 0.24, 0.18]}
          >
            <AdaptiveMaterial
              simplified={simplified}
              color="#c8c8ce"
              roughness={0.56}
              metalness={0.18}
            />
          </mesh>

          <mesh
            geometry={unitBoxGeometry}
            position={[poleOffset, postCapY, -0.16]}
            scale={[0.34, 0.24, 0.18]}
          >
            <AdaptiveMaterial
              simplified={simplified}
              color="#c8c8ce"
              roughness={0.56}
              metalness={0.18}
            />
          </mesh>

          <mesh
            geometry={unitBoxGeometry}
            position={[-poleOffset, postBaseY, -0.16]}
            scale={[0.28, 0.64, 0.2]}
          >
            <AdaptiveMaterial
              simplified={simplified}
              color="#c6c6cb"
              roughness={0.62}
              metalness={0.16}
            />
          </mesh>

          <mesh
            geometry={unitBoxGeometry}
            position={[poleOffset, postBaseY, -0.16]}
            scale={[0.28, 0.64, 0.2]}
          >
            <AdaptiveMaterial
              simplified={simplified}
              color="#c6c6cb"
              roughness={0.62}
              metalness={0.16}
            />
          </mesh>
        </>
      ) : null}

      {/* Main panel: white frame, blue face, inset white stroke. */}
      <mesh
        geometry={getRoundedPanelGeometry(
          layout.width + 0.14,
          topPanelHeight + 0.14,
          0.26,
          0.12,
        )}
        position={[0, topPanelY, faceZ - 0.1]}
      >
        <PanelMaterial
          color={signFrame}
          {...litProps}
          {...panelMaterialProps}
        />
      </mesh>
      <mesh
        geometry={getRoundedPanelGeometry(
          layout.width,
          topPanelHeight,
          0.2,
          0.16,
        )}
        position={[0, topPanelY, faceZ - 0.08]}
      >
        <PanelMaterial color={signBlue} {...litProps} {...panelMaterialProps} />
      </mesh>
      {!minimal ? (
        <>
          <mesh
            geometry={getRoundedPanelGeometry(
              layout.width - strokeInset * 2,
              topPanelHeight - strokeInset * 2,
              0.12,
            )}
            position={[0, topPanelY, faceZ + 0.004]}
          >
            <meshBasicMaterial
              color={signStroke}
              transparent={isTransparent}
              opacity={opacity}
            />
          </mesh>
          <mesh
            geometry={getRoundedPanelGeometry(
              layout.width - strokeInset * 2 - 0.08,
              topPanelHeight - strokeInset * 2 - 0.08,
              0.09,
            )}
            position={[0, topPanelY, faceZ + 0.008]}
          >
            <meshBasicMaterial
              color={signBlue}
              transparent={isTransparent}
              opacity={opacity}
            />
          </mesh>
        </>
      ) : null}

      {/* Year badge in the milestone's accent colour. */}
      <mesh
        geometry={getRoundedPanelGeometry(badgeWidth, badgeHeight, 0.19)}
        position={[0, badgeY, faceZ + 0.014]}
      >
        <meshBasicMaterial
          color={accent}
          transparent={isTransparent}
          opacity={opacity}
        />
      </mesh>
      <Text
        position={[0, badgeY, textZ]}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        font={textFontPath}
        fontSize={layout.yearFontSize * 0.74}
        letterSpacing={0.06}
        color="#13263a"
        fillOpacity={opacity}
      >
        {String(milestone.year).toUpperCase()}
      </Text>

      <Text
        position={[0, titleY, textZ]}
        anchorX="center"
        anchorY="middle"
        textAlign="center"
        whiteSpace="nowrap"
        font={textFontPath}
        fontSize={titleFontSize}
        color="#ffffff"
        outlineWidth={titleFontSize * 0.012}
        outlineColor="#ffffff"
        fillOpacity={opacity}
        outlineOpacity={opacity}
      >
        {sign.title}
      </Text>

        <>
          <mesh
            geometry={unitPlaneGeometry}
            position={[0, dividerY, faceZ + 0.014]}
            scale={[layout.width * 0.22, 0.03, 1]}
          >
            <meshBasicMaterial
              color={accent}
              transparent={isTransparent}
              opacity={opacity}
            />
          </mesh>
          <Text
            position={[0, taglineY, textZ]}
            anchorX="center"
            anchorY="middle"
            textAlign="center"
            font={textFontPath}
            fontSize={layout.detailFontSize * 1.12}
            lineHeight={1.35}
            color={isActive ? "#f2f8ff" : "#dbe9f6"}
            maxWidth={layout.width * 0.68}
            fillOpacity={opacity}
          >
            {sign.tagline}
          </Text>
        </>

      {/* Footer plate: white with blue lettering, like a supplementary sign. */}
        <>
          <mesh
            geometry={getRoundedPanelGeometry(
              lowerPanelWidth + 0.1,
              lowerPanelHeight + 0.1,
              0.18,
              0.1,
            )}
            position={[0, lowerPanelY, faceZ - 0.09]}
          >
            <PanelMaterial
              color={signBlue}
              {...litProps}
              {...panelMaterialProps}
            />
          </mesh>
          <mesh
            geometry={getRoundedPanelGeometry(
              lowerPanelWidth,
              lowerPanelHeight,
              0.13,
              0.12,
            )}
            position={[0, lowerPanelY, faceZ - 0.07]}
          >
            <PanelMaterial
              color={signStroke}
              {...litProps}
              {...panelMaterialProps}
            />
          </mesh>
          <Text
            position={[0, lowerPanelY, textZ]}
            anchorX="center"
            anchorY="middle"
            textAlign="center"
            whiteSpace="nowrap"
            font={textFontPath}
            fontSize={Math.min(
              layout.detailFontSize * 0.98,
              (lowerPanelWidth - 0.4) /
                (Math.max(sign.footer.length, 1) * 0.48),
            )}
            letterSpacing={0.02}
            color={signBlue}
            fillOpacity={opacity}
          >
            {sign.footer}
          </Text>
        </>
    </group>
  );
}

function RoadSignal({
  milestone,
  layout,
  signalState = "red",
  detailLevel = 0,
}) {
  const simplified = detailLevel >= 1;
  const minimal = detailLevel >= 2;
  const signalX = layout.width * 0.5 + 0.52;
  const signalY = milestone.position[1] + layout.yOffset - 0.55;
  const signalZ = milestone.position[2] + signalLeadDistance;
  const redActive = signalState !== "green";
  const greenActive = signalState === "green";
  const activeLampScale = 1.06;

  return (
    <group position={[signalX, signalY, signalZ]} scale={layout.scale * 0.94}>
      <mesh
        geometry={unitPoleGeometry}
        position={[0, -1.2, -0.04]}
        scale={[1, 3, 1]}
      >
        <AdaptiveMaterial
          simplified={simplified}
          color="#9ca7b3"
          roughness={0.4}
          metalness={0.64}
        />
      </mesh>

      <mesh
        geometry={unitBoxGeometry}
        position={[0, 0.5, 0]}
        scale={[0.86, 1.66, 0.52]}
      >
        <AdaptiveMaterial
          simplified={simplified}
          color="#192028"
          roughness={0.56}
          metalness={0.22}
        />
      </mesh>

      <mesh geometry={unitLampGeometry} position={[0, 0.9, 0.28]} scale={0.21}>
        <meshBasicMaterial color={redActive ? "#ff4d43" : "#220606"} />
      </mesh>

      {redActive && !minimal ? (
        <mesh
          geometry={unitLampGeometry}
          position={[0, 0.9, 0.34]}
          scale={0.24 * activeLampScale}
        >
          <meshBasicMaterial color="#ff7a72" transparent opacity={0.24} />
        </mesh>
      ) : null}

      <mesh geometry={unitLampGeometry} position={[0, 0.16, 0.28]} scale={0.21}>
        <meshBasicMaterial color={greenActive ? "#4ef06f" : "#071a0a"} />
      </mesh>

      {greenActive && !minimal ? (
        <mesh
          geometry={unitLampGeometry}
          position={[0, 0.16, 0.34]}
          scale={0.24 * activeLampScale}
        >
          <meshBasicMaterial color="#82ff9b" transparent opacity={0.24} />
        </mesh>
      ) : null}
    </group>
  );
}

function ImpactFadeCard({ impact, onComplete }) {
  const groupRef = useRef(null);
  const elapsedMsRef = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) {
      return;
    }

    elapsedMsRef.current += delta * 1000;
    const progress = clamp01(elapsedMsRef.current / fadeOutDurationMs);
    const nextOpacity = 1 - easeOutCubic(progress);

    groupRef.current.traverse((node) => {
      if (node.material) {
        if (Array.isArray(node.material)) {
          node.material.forEach((material) => {
            if (material && "opacity" in material) {
              material.opacity = nextOpacity;
            }
          });
        } else if ("opacity" in node.material) {
          node.material.opacity = nextOpacity;
        }
      }

      if (typeof node.fillOpacity === "number") {
        node.fillOpacity = nextOpacity;
      }
    });

    if (progress >= 1) {
      onComplete(impact.id);
    }
  });

  return (
    <group ref={groupRef}>
      <MilestoneCard
        milestone={impact.milestone}
        isActive={false}
        isHovered={false}
        layout={impact.layout}
        opacity={1}
        positionOverride={impact.worldPosition}
        interactive={false}
        onHover={() => () => {}}
        onSelect={() => {}}
      />
    </group>
  );
}

function ImpactShatterBurst({ impact, onComplete }) {
  const fragmentsRef = useRef(null);
  const dustRef = useRef(null);
  const elapsedRef = useRef(0);
  const detailLevel = impact.detailLevel ?? 0;
  const pieceBlueprints = useMemo(
    () =>
      createFragmentBlueprints(
        impact.milestone,
        impact.layout,
        createSeededRandom(hashString(`${impact.id}-shatter`)),
        detailLevel,
      ),
    [detailLevel, impact.id, impact.layout, impact.milestone],
  );
  const dustBlueprints = useMemo(
    () => createDustBlueprints(detailLevel),
    [detailLevel],
  );
  const piecesStateRef = useRef(
    pieceBlueprints.map((piece) => ({
      position: piece.initialPosition.clone(),
      velocity: piece.velocity.clone(),
      rotation: piece.rotation.clone(),
      angularVelocity: piece.angularVelocity.clone(),
      size: piece.size.clone(),
      color: piece.color.clone(),
      bounced: 0,
    })),
  );
  const dustStateRef = useRef(
    dustBlueprints.map((particle) => ({
      position: particle.initialPosition.clone(),
      velocity: particle.velocity.clone(),
    })),
  );
  const fragmentDummy = useMemo(() => new THREE.Object3D(), []);
  const fragmentScale = impact.layout.scale;
  const groundY = -impact.layout.height * 0.78;

  useEffect(() => {
    if (!fragmentsRef.current) {
      return undefined;
    }

    pieceBlueprints.forEach((piece, index) => {
      fragmentsRef.current.setColorAt(index, piece.color);
    });

    fragmentsRef.current.instanceColor.needsUpdate = true;

    return undefined;
  }, [pieceBlueprints]);

  useFrame((_, delta) => {
    if (!fragmentsRef.current || !dustRef.current) {
      return;
    }

    elapsedRef.current += delta;
    const elapsed = elapsedRef.current;
    const progress = clamp01(elapsed / explosionLifetime);
    const fade = 1 - easeOutCubic(progress);

    piecesStateRef.current.forEach((piece, index) => {
      piece.velocity.y -= 13.6 * delta;
      piece.position.addScaledVector(piece.velocity, delta);

      if (piece.position.y < groundY && piece.bounced < 1) {
        piece.position.y = groundY;
        piece.velocity.y = Math.abs(piece.velocity.y) * 0.28;
        piece.velocity.x *= 0.72;
        piece.velocity.z *= 0.72;
        piece.angularVelocity.multiplyScalar(0.72);
        piece.bounced += 1;
      } else if (piece.position.y < groundY) {
        piece.position.y = groundY;
        piece.velocity.multiplyScalar(0.84);
      }

      piece.velocity.multiplyScalar(0.988);
      piece.rotation.x += piece.angularVelocity.x * delta;
      piece.rotation.y += piece.angularVelocity.y * delta;
      piece.rotation.z += piece.angularVelocity.z * delta;

      const smear = 1 + Math.min(piece.velocity.length() * 0.032, 0.32) * fade;

      fragmentDummy.position.copy(piece.position);
      fragmentDummy.rotation.set(
        piece.rotation.x,
        piece.rotation.y,
        piece.rotation.z,
      );
      fragmentDummy.scale.set(piece.size.x, piece.size.y, piece.size.z * smear);
      fragmentDummy.updateMatrix();
      fragmentsRef.current.setMatrixAt(index, fragmentDummy.matrix);
    });

    dustStateRef.current.forEach((particle, index) => {
      particle.velocity.y -= 4.4 * delta;
      particle.position.addScaledVector(particle.velocity, delta);
      dustRef.current.geometry.attributes.position.setXYZ(
        index,
        particle.position.x,
        particle.position.y,
        particle.position.z,
      );
    });

    fragmentsRef.current.instanceMatrix.needsUpdate = true;
    fragmentsRef.current.material.opacity = 0.98 * fade;
    dustRef.current.geometry.attributes.position.needsUpdate = true;
    dustRef.current.material.opacity =
      0.34 * (1 - clamp01(elapsed / dustLifetime));

    if (progress >= 1) {
      onComplete(impact.id);
    }
  });

  return (
    <group position={impact.worldPosition} scale={fragmentScale}>
      <instancedMesh
        ref={fragmentsRef}
        args={[null, null, pieceBlueprints.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
        {detailLevel >= 1 ? (
          <meshLambertMaterial vertexColors transparent opacity={1} />
        ) : (
          <meshStandardMaterial
            vertexColors
            transparent
            opacity={1}
            roughness={0.36}
            metalness={0.14}
          />
        )}
      </instancedMesh>
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={new Float32Array(dustBlueprints.length * 3)}
            count={dustBlueprints.length}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ead9bb"
          size={0.12}
          transparent
          opacity={0.28}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function ImpactRebuildBurst({ impact, onComplete, positionOverride }) {
  const fragmentsRef = useRef(null);
  const dustRef = useRef(null);
  const flashRef = useRef(null);
  const elapsedRef = useRef(0);
  const detailLevel = impact.detailLevel ?? 0;
  const pieceBlueprints = useMemo(
    () =>
      createRebuildFragmentBlueprints(
        impact.milestone,
        impact.layout,
        detailLevel,
      ),
    [detailLevel, impact.layout, impact.milestone],
  );
  const dustBlueprints = useMemo(
    () => createDustBlueprints(detailLevel),
    [detailLevel],
  );
  const fragmentDummy = useMemo(() => new THREE.Object3D(), []);
  const fragmentScale = impact.layout.scale;

  useEffect(() => {
    if (!fragmentsRef.current) {
      return undefined;
    }

    pieceBlueprints.forEach((piece, index) => {
      fragmentsRef.current.setColorAt(index, piece.color);
    });

    fragmentsRef.current.instanceColor.needsUpdate = true;

    return undefined;
  }, [pieceBlueprints]);

  useFrame((_, delta) => {
    if (!fragmentsRef.current || !dustRef.current) {
      return;
    }

    elapsedRef.current += delta;
    const progress = clamp01(elapsedRef.current / rebuildLifetime);
    const eased = easeOutCubic(progress);
    const inverse = 1 - eased;
    const flashProgress = clamp01((progress - 0.72) / 0.28);
    const flashOpacity = Math.sin(flashProgress * Math.PI) * 0.42;

    pieceBlueprints.forEach((piece, index) => {
      fragmentDummy.position
        .copy(piece.scatterPosition)
        .lerp(piece.initialPosition, eased);
      fragmentDummy.rotation.set(
        THREE.MathUtils.lerp(piece.scatterRotation.x, piece.rotation.x, eased),
        THREE.MathUtils.lerp(piece.scatterRotation.y, piece.rotation.y, eased),
        THREE.MathUtils.lerp(piece.scatterRotation.z, piece.rotation.z, eased),
      );
      const smear = 1 + inverse * 0.34;

      fragmentDummy.scale.set(piece.size.x, piece.size.y, piece.size.z * smear);
      fragmentDummy.updateMatrix();
      fragmentsRef.current.setMatrixAt(index, fragmentDummy.matrix);
    });

    dustBlueprints.forEach((particle, index) => {
      dustRef.current.geometry.attributes.position.setXYZ(
        index,
        particle.initialPosition.x * inverse,
        particle.initialPosition.y * inverse,
        particle.initialPosition.z * inverse,
      );
    });

    fragmentsRef.current.instanceMatrix.needsUpdate = true;
    fragmentsRef.current.material.opacity = 0.3 + eased * 0.7;
    dustRef.current.geometry.attributes.position.needsUpdate = true;
    dustRef.current.material.opacity = 0.22 * inverse;

    if (flashRef.current) {
      flashRef.current.material.opacity = flashOpacity;
      flashRef.current.scale.setScalar(1 + inverse * 0.06);
    }

    if (progress >= 1) {
      onComplete(impact.id);
    }
  });

  return (
    <group
      position={positionOverride || impact.worldPosition}
      scale={fragmentScale}
    >
      <instancedMesh
        ref={fragmentsRef}
        args={[null, null, pieceBlueprints.length]}
      >
        <boxGeometry args={[1, 1, 1]} />
        {detailLevel >= 1 ? (
          <meshLambertMaterial vertexColors transparent opacity={1} />
        ) : (
          <meshStandardMaterial
            vertexColors
            transparent
            opacity={1}
            roughness={0.36}
            metalness={0.14}
          />
        )}
      </instancedMesh>
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={new Float32Array(dustBlueprints.length * 3)}
            count={dustBlueprints.length}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ead9bb"
          size={0.12}
          transparent
          opacity={0.22}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
      <mesh ref={flashRef} position={[0, 0.02, 0.18]}>
        <planeGeometry
          args={[impact.layout.width + 0.24, impact.layout.height + 0.24]}
        />
        <meshBasicMaterial
          color={impact.milestone.accent}
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function PlaceholderVehicle() {
  const { scene } = useGLTF(carModelPath, false, true);

  const carScene = useMemo(() => {
    const clonedScene = scene.clone(true);

    clonedScene.traverse((node) => {
      if (node.isMesh) {
        node.castShadow = false;
        node.receiveShadow = false;

        // Clone before tweaking so remounts don't compound edits on the cached GLTF materials.
        if (node.material && !Array.isArray(node.material)) {
          node.material = node.material.clone();
        }

        if (node.material && "envMapIntensity" in node.material) {
          node.material.envMapIntensity = 1.35;
        }

        if (node.material && "roughness" in node.material) {
          node.material.roughness = Math.max(
            node.material.roughness * 0.82,
            0.22,
          );
        }
      }
    });

    clonedScene.rotation.set(...carRotation);
    clonedScene.scale.setScalar(carScale);

    return clonedScene;
  }, [scene]);

  return (
    <group position={[0, 0.82, 4.6]}>
      <primitive object={carScene} position={[1, 0.1, -5]} />
    </group>
  );
}

function useCityEnvironment(qualityTier = 0) {
  const { scene } = useGLTF(cityModelPath, false, true);
  const hideSmallDetails = qualityTier >= 2;

  // Built once per model: quality changes only toggle visibility, so a slow
  // device stepping down never pays for re-cloning the whole city.
  const { cityScenes, segmentLength, smallDetailMeshes, cityMaterials } =
    useMemo(() => {
      const lambertBySource = new Map();
      const toLambert = (material) => {
        if (
          !material?.isMeshStandardMaterial &&
          !material?.isMeshPhysicalMaterial
        ) {
          return material;
        }

        if (!lambertBySource.has(material)) {
          lambertBySource.set(material, createLambertCityMaterial(material));
        }

        return lambertBySource.get(material);
      };
      const detailMeshes = [];

      const createCityScene = () => {
        const clonedScene = scene.clone(true);

        clonedScene.traverse((node) => {
          if (!node.isMesh) {
            return;
          }

          node.castShadow = false;
          node.receiveShadow = false;
          node.material = Array.isArray(node.material)
            ? node.material.map(toLambert)
            : toLambert(node.material);

          if (node.geometry) {
            if (!node.geometry.boundingSphere) {
              node.geometry.computeBoundingSphere();
            }

            if (
              (node.geometry.boundingSphere?.radius ?? 1) <
              smallCityDetailRadius
            ) {
              detailMeshes.push(node);
            }
          }
        });

        clonedScene.rotation.set(...cityRotation);
        clonedScene.scale.setScalar(cityScale);

        return clonedScene;
      };

      const primaryScene = createCityScene();
      const secondaryScene = createCityScene();
      const bounds = new THREE.Box3().setFromObject(primaryScene);
      const size = bounds.getSize(new THREE.Vector3());

      return {
        cityScenes: [primaryScene, secondaryScene],
        segmentLength: Math.max(size.x, size.z, 120),
        smallDetailMeshes: detailMeshes,
        cityMaterials: [...lambertBySource.values()],
      };
    }, [scene]);

  useEffect(() => {
    smallDetailMeshes.forEach((mesh) => {
      mesh.visible = !hideSmallDetails;
    });
  }, [hideSmallDetails, smallDetailMeshes]);

  useEffect(
    () => () => {
      cityMaterials.forEach((material) => material.dispose());
    },
    [cityMaterials],
  );

  return { cityScenes, segmentLength };
}

function RepeatingCityEnvironment({
  progressRef,
  roadTravelDistance,
  qualityTier = 0,
  useSingleSegment = false,
}) {
  const useCompactScene = qualityTier >= 2;
  const { cityScenes, segmentLength } = useCityEnvironment(qualityTier);
  const leadRef = useRef(null);
  const trailRef = useRef(null);
  const trailingOffset = useCompactScene ? segmentLength * 0.72 : segmentLength;

  useFrame(() => {
    const travelOffset =
      (progressRef?.current?.value ?? 0) * roadTravelDistance;
    const wrappedOffset = THREE.MathUtils.euclideanModulo(
      travelOffset,
      segmentLength,
    );

    if (leadRef.current) {
      leadRef.current.position.z = cityBasePosition[2] + wrappedOffset;
    }

    if (trailRef.current) {
      trailRef.current.position.z =
        cityBasePosition[2] - trailingOffset + wrappedOffset;
    }
  });

  return (
    <>
      <primitive
        ref={leadRef}
        object={cityScenes[0]}
        position={[
          cityBasePosition[0],
          cityBasePosition[1],
          cityBasePosition[2],
        ]}
      />
      {cityScenes[1] && !useSingleSegment ? (
        <primitive
          ref={trailRef}
          object={cityScenes[1]}
          position={[
            cityBasePosition[0],
            cityBasePosition[1],
            cityBasePosition[2] - trailingOffset,
          ]}
        />
      ) : null}
    </>
  );
}

function AtmosphereDome() {
  const uniforms = useMemo(
    () => ({
      topColor: { value: new THREE.Color("#5f8fc9") },
      horizonColor: { value: new THREE.Color("#c9dcf2") },
      bottomColor: { value: new THREE.Color("#8ea4ba") },
    }),
    [],
  );

  return (
    <mesh scale={420}>
      <sphereGeometry args={[1, 48, 48]} />
      <shaderMaterial
        args={[
          {
            uniforms,
            vertexShader: atmosphereVertexShader,
            fragmentShader: atmosphereFragmentShader,
            side: THREE.BackSide,
            depthWrite: false,
          },
        ]}
      />
    </mesh>
  );
}

function RoadScene({
  progressRef,
  sceneData,
  reducedMotion = false,
  onImpact,
  signalStateById = {},
  qualityTier = 0,
}) {
  const navigate = useNavigate();
  const worldRef = useRef(null);
  const { size } = useThree();
  const { allMilestones, roadTravelDistance } = sceneData;
  const lastMilestoneId = allMilestones.at(-1)?.id ?? null;
  const [hoveredMilestone, setHoveredMilestone] = useState(null);
  const [impactStates, setImpactStates] = useState([]);
  const [removedMilestoneIds, setRemovedMilestoneIds] = useState([]);
  const impactIdsRef = useRef(new Set());
  const restoredHitIdsRef = useRef(new Set());
  const impactTimeoutsRef = useRef([]);
  const cullNodesRef = useRef(new Map());
  const isMobileViewport = size.width < 640;
  const useBalancedScene = isMobileViewport || qualityTier >= 1;
  const useCompactScene = isMobileViewport || qualityTier >= 2;
  const cardDetailLevel = useCompactScene ? 2 : useBalancedScene ? 1 : 0;
  const cardLayout = isMobileViewport ? mobileCardLayout : desktopCardLayout;

  const registerCullNode = (key, cullZ) => (node) => {
    if (node) {
      node.userData.cullZ = cullZ;
      cullNodesRef.current.set(key, node);
    } else {
      cullNodesRef.current.delete(key);
    }
  };

  useEffect(() => {
    setImpactStates([]);
    setRemovedMilestoneIds([]);
    impactIdsRef.current = new Set();
    restoredHitIdsRef.current = new Set();

    impactTimeoutsRef.current.forEach((timeoutId) => {
      window.clearTimeout(timeoutId);
    });

    impactTimeoutsRef.current = [];

    return () => {
      impactTimeoutsRef.current.forEach((timeoutId) => {
        window.clearTimeout(timeoutId);
      });
      impactTimeoutsRef.current = [];
    };
  }, [sceneData]);

  const completeImpact = (impactId) => {
    impactIdsRef.current.delete(impactId);
    restoredHitIdsRef.current.delete(impactId);
    setImpactStates((current) =>
      current.filter((impact) => impact.id !== impactId),
    );
    setRemovedMilestoneIds((current) =>
      current.includes(impactId) ? current : [...current, impactId],
    );
  };

  const completeRebuild = (impactId) => {
    const impact = impactStates.find((state) => state.id === impactId);
    const worldZ = worldRef.current?.position.z ?? 0;

    if (
      impact &&
      impact.localPosition[2] + worldZ + cardDepth * 0.5 >= collisionFrontZ
    ) {
      impactIdsRef.current.delete(impactId);
      setImpactStates((current) =>
        current.filter((state) => state.id !== impactId),
      );
      return;
    }

    setImpactStates((current) =>
      current.map((impact) =>
        impact.id === impactId
          ? {
              ...impact,
              stage: "restored",
            }
          : impact,
      ),
    );
  };

  useFrame(() => {
    const travelOffset =
      (progressRef?.current?.value ?? 0) * roadTravelDistance;

    if (worldRef.current) {
      worldRef.current.position.z = THREE.MathUtils.lerp(
        worldRef.current.position.z,
        travelOffset,
        0.08,
      );

      const worldZ = worldRef.current.position.z;

      cullNodesRef.current.forEach((node) => {
        const cardWorldZ = node.userData.cullZ + worldZ;
        node.visible =
          cardWorldZ <= visibleSceneFrontZ && cardWorldZ >= visibleSceneBackZ;
      });

      // Every check below uses where each card actually is (the eased world
      // position), not which way the visitor last scrolled. The world keeps
      // gliding for a moment after the scroll stops, so a scroll-direction
      // check missed cards that came back into view during that glide.
      {
        const restoredCollision = impactStates.find((impact) => {
          if (
            (impact.stage !== "restored" && impact.stage !== "refading") ||
            restoredHitIdsRef.current.has(impact.id)
          ) {
            return false;
          }

          return (
            impact.localPosition[2] +
              worldRef.current.position.z +
              cardDepth * 0.5 >=
            collisionFrontZ
          );
        });

        if (restoredCollision) {
          // State updates land a frame or two later; don't hit it twice.
          restoredHitIdsRef.current.add(restoredCollision.id);
          setImpactStates((current) =>
            current.map((impact) =>
              impact.id === restoredCollision.id
                ? {
                    ...impact,
                    worldPosition: [
                      impact.localPosition[0],
                      impact.localPosition[1],
                      impact.localPosition[2] + worldRef.current.position.z,
                    ],
                    stage: "hitstop",
                  }
                : impact,
            ),
          );

          if (!reducedMotion && onImpact) {
            onImpact();
          }

          const timeoutId = window.setTimeout(() => {
            setImpactStates((current) =>
              current.map((impact) =>
                impact.id === restoredCollision.id
                  ? {
                      ...impact,
                      stage: reducedMotion ? "fading" : "exploding",
                    }
                  : impact,
              ),
            );
          }, hitStopDurationMs);

          impactTimeoutsRef.current.push(timeoutId);
          return;
        }
      }

      const nextCollision = allMilestones.find((milestone) => {
        if (
          impactIdsRef.current.has(milestone.id) ||
          removedMilestoneIds.includes(milestone.id)
        ) {
          return false;
        }

        const cardWorldZ = milestone.position[2] + worldRef.current.position.z;
        return cardWorldZ + cardDepth * 0.5 >= collisionFrontZ;
      });

      if (nextCollision) {
        impactIdsRef.current.add(nextCollision.id);

        const resolvedPosition = resolveMilestonePosition(
          nextCollision,
          cardLayout,
        );
        const impact = {
          id: nextCollision.id,
          milestone: nextCollision,
          layout: { ...cardLayout },
          worldPosition: [
            resolvedPosition[0],
            resolvedPosition[1],
            nextCollision.position[2] + worldRef.current.position.z,
          ],
          localPosition: [
            resolvedPosition[0],
            resolvedPosition[1],
            nextCollision.position[2],
          ],
          detailLevel: cardDetailLevel,
          stage: "hitstop",
        };

        setImpactStates((current) => [...current, impact]);

        if (!reducedMotion && onImpact) {
          onImpact();
        }

        const timeoutId = window.setTimeout(() => {
          setImpactStates((current) =>
            current.map((state) =>
              state.id === nextCollision.id
                ? {
                    ...state,
                    stage: reducedMotion ? "fading" : "exploding",
                  }
                : state,
            ),
          );
        }, hitStopDurationMs);

        impactTimeoutsRef.current.push(timeoutId);
      }

      // Rebuild every shattered card that is back in front of the car, all in
      // the same frame, so a fast scroll back restores each one it passes.
      const rebuilds = allMilestones.filter((milestone) => {
        if (
          !removedMilestoneIds.includes(milestone.id) ||
          impactIdsRef.current.has(milestone.id)
        ) {
          return false;
        }

        const cardWorldZ = milestone.position[2] + worldRef.current.position.z;
        return (
          cardWorldZ + cardDepth * 0.5 <=
          collisionFrontZ - collisionReleaseMargin
        );
      });

      if (rebuilds.length > 0) {
        const nextImpacts = rebuilds.map((milestone) => {
          impactIdsRef.current.add(milestone.id);

          const resolvedPosition = resolveMilestonePosition(
            milestone,
            cardLayout,
          );

          return {
            id: milestone.id,
            milestone,
            layout: { ...cardLayout },
            worldPosition: [
              resolvedPosition[0],
              resolvedPosition[1],
              milestone.position[2] + worldRef.current.position.z,
            ],
            localPosition: [
              resolvedPosition[0],
              resolvedPosition[1],
              milestone.position[2],
            ],
            detailLevel: cardDetailLevel,
            stage: reducedMotion ? "refading" : "rebuilding",
          };
        });

        setImpactStates((current) => [
          ...current.filter(
            (impact) => !nextImpacts.some((next) => next.id === impact.id),
          ),
          ...nextImpacts,
        ]);
      }
    }
  }, -1);

  const hiddenMilestoneIds = new Set([
    ...removedMilestoneIds,
    ...impactStates.map((impact) => impact.id),
  ]);

  return (
    <>
      <color attach="background" args={["#7ea8d1"]} />
      <fog attach="fog" args={["#7f9db8", 46, 190]} />
      {!useCompactScene ? <AtmosphereDome /> : null}
      {!useCompactScene ? (
        <Sky
          distance={450000}
          sunPosition={[14, 11, -10]}
          inclination={0.49}
          azimuth={0.22}
          mieCoefficient={0.0018}
          mieDirectionalG={0.8}
          rayleigh={2.6}
          turbidity={2.6}
        />
      ) : null}
      {!useCompactScene ? (
        <Environment
          files={environmentFiles}
          background={false}
          environmentIntensity={environmentIntensity}
        />
      ) : null}
      <PerspectiveCamera
        makeDefault
        position={cardLayout.cameraPosition}
        fov={cardLayout.cameraFov}
      />
      <ambientLight intensity={useCompactScene ? 1.2 : 1.25} color="#edf4ff" />
      <hemisphereLight
        intensity={useCompactScene ? 0.42 : 0.9}
        groundColor="#22262b"
        color="#d6e7fb"
      />
      <directionalLight
        intensity={useCompactScene ? 1.1 : 2.15}
        color="#f6f9ff"
        position={[12, 16, 8]}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />
      {!useCompactScene ? (
        <directionalLight
          intensity={0.85}
          color="#bdd7ff"
          position={[-10, 8, 14]}
        />
      ) : null}
      <pointLight
        intensity={useCompactScene ? 0.3 : 0.75}
        color="#d9e8ff"
        position={[0, 4, 6]}
        distance={24}
      />

      <RepeatingCityEnvironment
        progressRef={progressRef}
        roadTravelDistance={roadTravelDistance}
        qualityTier={qualityTier}
        useSingleSegment={qualityTier >= 2}
      />

      <group ref={worldRef}>
        {allMilestones
          .filter((milestone) => milestone.id !== lastMilestoneId)
          .map((milestone) => (
            <group
              key={milestone.id + "-signal"}
              ref={registerCullNode(
                milestone.id + "-signal",
                milestone.position[2],
              )}
            >
              <RoadSignal
                milestone={milestone}
                layout={cardLayout}
                signalState={signalStateById[milestone.id] || "red"}
                detailLevel={cardDetailLevel}
              />
            </group>
          ))}

        {allMilestones
          .filter((milestone) => !hiddenMilestoneIds.has(milestone.id))
          .map((milestone) => (
            <group
              key={milestone.id}
              ref={registerCullNode(milestone.id, milestone.position[2])}
            >
              <MilestoneCard
                milestone={milestone}
                isActive={hoveredMilestone === milestone.id}
                isHovered={hoveredMilestone === milestone.id}
                layout={cardLayout}
                detailLevel={cardDetailLevel}
                onHover={(hovered) => () => {
                  setHoveredMilestone(hovered ? milestone.id : null);
                }}
                onSelect={() => {
                  navigate("/journey/" + milestone.slug);
                }}
              />
            </group>
          ))}

        {impactStates
          .filter((impact) => impact.stage === "refading")
          .map((impact) => (
            <MilestoneCard
              key={impact.id}
              milestone={impact.milestone}
              isActive={false}
              isHovered={false}
              layout={impact.layout}
              detailLevel={cardDetailLevel}
              positionOverride={impact.localPosition}
              interactive={false}
              onHover={() => () => {}}
              onSelect={() => {}}
            />
          ))}

        {impactStates
          .filter((impact) => impact.stage === "rebuilding")
          .map((impact) => (
            <ImpactRebuildBurst
              key={impact.id}
              impact={impact}
              positionOverride={impact.localPosition}
              onComplete={completeRebuild}
            />
          ))}

        {impactStates
          .filter((impact) => impact.stage === "restored")
          .map((impact) => (
            <MilestoneCard
              key={impact.id}
              milestone={impact.milestone}
              isActive={false}
              isHovered={false}
              layout={impact.layout}
              detailLevel={cardDetailLevel}
              positionOverride={impact.localPosition}
              interactive={false}
              onHover={() => () => {}}
              onSelect={() => {}}
            />
          ))}
      </group>

      {impactStates.map((impact) => {
        if (impact.stage === "hitstop") {
          return (
            <MilestoneCard
              key={impact.id}
              milestone={impact.milestone}
              isActive={false}
              isHovered={false}
              layout={impact.layout}
              detailLevel={cardDetailLevel}
              positionOverride={impact.worldPosition}
              interactive={false}
              onHover={() => () => {}}
              onSelect={() => {}}
            />
          );
        }

        if (impact.stage === "fading") {
          return (
            <ImpactFadeCard
              key={impact.id}
              impact={impact}
              onComplete={completeImpact}
            />
          );
        }

        if (impact.stage === "refading") {
          return null;
        }

        if (impact.stage === "rebuilding") {
          return null;
        }

        if (impact.stage === "restored") {
          return null;
        }

        return (
          <ImpactShatterBurst
            key={impact.id}
            impact={impact}
            onComplete={completeImpact}
          />
        );
      })}

      <PlaceholderVehicle />
    </>
  );
}

// Rendered inside the Suspense boundary: it mounts only once the models,
// textures, and fonts are ready, and tells the page to drop its loader.
function SceneReadySignal({ onReady }) {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return null;
}

function DriveExperience({
  progressRef,
  sceneData,
  reducedMotion = false,
  onImpact,
  activeStopId,
  signalStateById,
}) {
  const [sceneProfile, setSceneProfile] = useState(() => detectSceneProfile());
  const [adaptiveQualityPenalty, setAdaptiveQualityPenalty] = useState(0);
  const [isRendering, setIsRendering] = useState(true);
  const [isSceneReady, setIsSceneReady] = useState(false);
  const markSceneReady = useCallback(() => setIsSceneReady(true), []);

  useEffect(() => {
    const updateSceneProfile = () => {
      const nextProfile = detectSceneProfile();

      // Only re-render the canvas when the profile actually changes.
      setSceneProfile((current) =>
        current.qualityTier === nextProfile.qualityTier &&
        current.isMobileViewport === nextProfile.isMobileViewport
          ? current
          : nextProfile,
      );
    };

    updateSceneProfile();
    window.addEventListener("resize", updateSceneProfile);

    return () => {
      window.removeEventListener("resize", updateSceneProfile);
    };
  }, []);

  // Render continuously only while the visitor interacts; when idle the
  // canvas switches to on-demand rendering so the GPU can rest.
  useEffect(() => {
    let timeoutId = null;
    const wake = () => {
      setIsRendering(true);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(
        () => setIsRendering(false),
        idleRenderTimeoutMs,
      );
    };
    const wakeEvents = [
      "scroll",
      "wheel",
      "pointermove",
      "pointerdown",
      "touchmove",
      "keydown",
      "resize",
    ];

    // A tab loaded in the background never painted, so redraw when it shows.
    const wakeWhenVisible = () => {
      if (document.visibilityState === "visible") {
        wake();
      }
    };

    wake();
    wakeEvents.forEach((eventName) =>
      window.addEventListener(eventName, wake, { passive: true }),
    );
    window.addEventListener("focus", wake);
    document.addEventListener("visibilitychange", wakeWhenVisible);

    return () => {
      window.clearTimeout(timeoutId);
      wakeEvents.forEach((eventName) =>
        window.removeEventListener(eventName, wake),
      );
      window.removeEventListener("focus", wake);
      document.removeEventListener("visibilitychange", wakeWhenVisible);
    };
  }, []);

  if (process.env.NODE_ENV === "test") {
    return <div className="drive-stage-fallback" aria-label="3d drive stage" />;
  }

  const resolvedSceneData = sceneData || buildJourneyScene([], 1);
  const baseQualityTier = sceneProfile.qualityTier;
  const qualityTier = Math.min(baseQualityTier + adaptiveQualityPenalty, 2);
  const cappedPixelRatio =
    typeof window !== "undefined"
      ? Math.min(window.devicePixelRatio || 1, 1.5)
      : 1;
  const canvasDpr =
    qualityTier >= 2
      ? Math.min(cappedPixelRatio, 0.9)
      : qualityTier === 1
        ? Math.min(cappedPixelRatio, 1)
        : cappedPixelRatio;

  return (
    <>
      <Canvas
        dpr={canvasDpr}
        frameloop={isRendering ? "always" : "demand"}
        shadows={false}
        performance={{ min: 0.5, debounce: 200 }}
        gl={{
          antialias: qualityTier === 0,
          alpha: false,
          stencil: false,
          depth: true,
          powerPreference: "high-performance",
        }}
      >
        <Suspense fallback={null}>
          {/* Remounted per active burst so idle gaps never read as low FPS. */}
          {isRendering ? (
            <PerformanceMonitor
              flipflops={2}
              bounds={() => [45, 58]}
              onDecline={() => {
                setAdaptiveQualityPenalty((current) =>
                  Math.min(current + 1, Math.max(0, 2 - baseQualityTier)),
                );
              }}
              onIncline={() => {
                setAdaptiveQualityPenalty((current) =>
                  Math.max(current - 1, 0),
                );
              }}
            />
          ) : null}
          <RoadScene
            progressRef={progressRef}
            sceneData={resolvedSceneData}
            reducedMotion={reducedMotion}
            onImpact={onImpact}
            activeStopId={activeStopId}
            signalStateById={signalStateById}
            qualityTier={qualityTier}
          />
          <SceneReadySignal onReady={markSceneReady} />
        </Suspense>
      </Canvas>
      {isSceneReady ? null : (
        <div
          className="drive-stage-fallback pointer-events-none absolute inset-0"
          role="status"
          aria-label="Loading the 3D drive"
        />
      )}
    </>
  );
}

useGLTF.preload(cityModelPath, false, true);
useGLTF.preload(carModelPath, false, true);

export default DriveExperience;
