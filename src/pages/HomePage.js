import { useEffect, useMemo, useRef, useState } from "react";
import { Mouse } from "lucide-react";
import { Link } from "react-router-dom";
import DriveExperience from "../components/DriveExperience";
import {
  buildJourneyScene,
  calculateScrollRunway,
  fetchJourneyEntries,
  getFallbackJourneyEntries,
  isSameJourneyList,
} from "../data/journeyData";

const stopDurationMs = 2000;
const stopReadableFrontZ = -5;

// Camera shake when the car hits a sign (Web Animations API).
const shakeKeyframes = [
  [0, 0, 0, 0],
  [-7, 3, -0.35, 0.16],
  [6, -2, 0.28, 0.34],
  [-5, 2, -0.22, 0.5],
  [4, -1, 0.12, 0.68],
  [-2, 0, -0.08, 0.84],
  [0, 0, 0, 1],
].map(([x, y, rotate, offset]) => ({
  transform: `translate(${x}px, ${y}px) rotate(${rotate}deg)`,
  offset,
}));
const shakeTiming = { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => {
      mediaQuery.removeEventListener("change", updatePreference);
    };
  }, []);

  return prefersReducedMotion;
}

function HomePage() {
  const heroRef = useRef(null);
  const stageRef = useRef(null);
  const scrollLockRef = useRef({
    active: false,
    id: null,
    progress: 0,
    targetY: 0,
    timeoutId: null,
  });
  const previousScrollYRef = useRef(
    typeof window !== "undefined" ? window.scrollY : 0,
  );
  const releasedStopIdsRef = useRef(new Set());
  const progressRef = useRef({ value: 0 });
  const progressBarRef = useRef(null);
  const progressTrackRef = useRef(null);
  const [journeys, setJourneys] = useState(getFallbackJourneyEntries);
  const [isSkipVisible, setIsSkipVisible] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(
    typeof window !== "undefined" ? window.innerWidth < 640 : false,
  );
  const [activeStopId, setActiveStopId] = useState(null);
  const [releasedStopIds, setReleasedStopIds] = useState([]);
  const prefersReducedMotion = usePrefersReducedMotion();
  // The road tells the career story; project case studies live on /portfolio.
  const sceneData = useMemo(() => {
    const careerEntries = journeys.filter(
      (entry) => entry.subcategory !== "projects",
    );

    return buildJourneyScene(careerEntries.length > 0 ? careerEntries : journeys);
  }, [journeys]);
  const firstMilestoneId = sceneData.allMilestones[0]?.id ?? null;
  const lastMilestoneId = sceneData.allMilestones.at(-1)?.id ?? null;
  const releasedStopIdSet = useMemo(
    () => new Set(releasedStopIds),
    [releasedStopIds],
  );
  const signalStateById = useMemo(
    () =>
      sceneData.allMilestones.reduce((states, milestone) => {
        states[milestone.id] =
          milestone.id === firstMilestoneId ||
          releasedStopIdSet.has(milestone.id)
            ? "green"
            : "red";

        if (activeStopId === milestone.id) {
          states[milestone.id] = "red";
        }

        return states;
      }, {}),
    [
      activeStopId,
      firstMilestoneId,
      releasedStopIdSet,
      sceneData.allMilestones,
    ],
  );

  const handleImpact = () => {
    if (prefersReducedMotion) {
      return;
    }

    stageRef.current?.animate?.(shakeKeyframes, shakeTiming);
  };

  useEffect(() => {
    let isActive = true;

    const loadJourneys = async () => {
      const nextJourneys = await fetchJourneyEntries();

      // Skip identical data so the road (and its stop state) isn't rebuilt.
      if (isActive) {
        setJourneys((current) =>
          isSameJourneyList(current, nextJourneys) ? current : nextJourneys,
        );
      }
    };

    loadJourneys();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setIsSkipVisible(true);
    }, 1200);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, []);

  useEffect(() => {
    releasedStopIdsRef.current = new Set(releasedStopIds);
  }, [releasedStopIds]);

  useEffect(() => {
    if (scrollLockRef.current.timeoutId) {
      window.clearTimeout(scrollLockRef.current.timeoutId);
    }

    scrollLockRef.current = {
      active: false,
      id: null,
      progress: 0,
      targetY: 0,
      timeoutId: null,
    };

    previousScrollYRef.current =
      typeof window !== "undefined" ? window.scrollY : 0;
    releasedStopIdsRef.current = new Set(
      firstMilestoneId ? [firstMilestoneId] : [],
    );
    setActiveStopId(null);
    setReleasedStopIds(firstMilestoneId ? [firstMilestoneId] : []);
  }, [firstMilestoneId, sceneData]);

  useEffect(
    () => () => {
      if (scrollLockRef.current.timeoutId) {
        window.clearTimeout(scrollLockRef.current.timeoutId);
      }
    },
    [],
  );

  useEffect(() => {
    if (!activeStopId) {
      return undefined;
    }

    const preventLockedScroll = (event) => {
      event.preventDefault();
      window.scrollTo({ top: scrollLockRef.current.targetY, behavior: "auto" });
    };

    const preventLockedKeys = (event) => {
      if (
        [
          "ArrowDown",
          "ArrowUp",
          "PageDown",
          "PageUp",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      ) {
        event.preventDefault();
        window.scrollTo({
          top: scrollLockRef.current.targetY,
          behavior: "auto",
        });
      }
    };

    window.addEventListener("wheel", preventLockedScroll, { passive: false });
    window.addEventListener("touchmove", preventLockedScroll, {
      passive: false,
    });
    window.addEventListener("keydown", preventLockedKeys);

    return () => {
      window.removeEventListener("wheel", preventLockedScroll);
      window.removeEventListener("touchmove", preventLockedScroll);
      window.removeEventListener("keydown", preventLockedKeys);
    };
  }, [activeStopId]);

  useEffect(() => {
    const handleResize = () => {
      setIsMobileViewport(window.innerWidth < 640);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    let frameId = null;

    const applyProgress = (value) => {
      progressRef.current.value = value;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform =
          "scaleX(" + Math.max(value, 0.03) + ")";
      }

      if (progressTrackRef.current) {
        progressTrackRef.current.setAttribute(
          "aria-valuenow",
          String(Math.round(value * 100)),
        );
      }
    };

    const updateScrollProgress = () => {
      if (!heroRef.current) {
        return;
      }

      const rect = heroRef.current.getBoundingClientRect();
      const heroStart = window.scrollY + rect.top;
      const maxScrollable = heroRef.current.offsetHeight - window.innerHeight;

      if (maxScrollable <= 0 || sceneData.roadTravelDistance <= 0) {
        applyProgress(0);
        return;
      }

      if (scrollLockRef.current.active) {
        if (Math.abs(window.scrollY - scrollLockRef.current.targetY) > 1) {
          window.scrollTo({
            top: scrollLockRef.current.targetY,
            behavior: "auto",
          });
        }

        applyProgress(scrollLockRef.current.progress);
        previousScrollYRef.current = scrollLockRef.current.targetY;
        return;
      }

      const travelled = Math.min(Math.max(-rect.top, 0), maxScrollable);
      const nextProgress = travelled / maxScrollable;
      const travelOffset = nextProgress * sceneData.roadTravelDistance;
      const isAdvancing = window.scrollY > previousScrollYRef.current;

      previousScrollYRef.current = window.scrollY;

      if (isAdvancing) {
        const nextStop = sceneData.allMilestones.find((milestone) => {
          if (
            milestone.id === firstMilestoneId ||
            milestone.id === lastMilestoneId
          ) {
            return false;
          }

          if (releasedStopIdsRef.current.has(milestone.id)) {
            return false;
          }

          const stopTravelOffset = stopReadableFrontZ - milestone.position[2];
          return travelOffset >= stopTravelOffset;
        });

        if (nextStop) {
          const stopTravelOffset = Math.min(
            Math.max(stopReadableFrontZ - nextStop.position[2], 0),
            sceneData.roadTravelDistance,
          );
          const lockedProgress =
            stopTravelOffset / sceneData.roadTravelDistance;
          const targetY = heroStart + lockedProgress * maxScrollable;

          if (scrollLockRef.current.timeoutId) {
            window.clearTimeout(scrollLockRef.current.timeoutId);
          }

          scrollLockRef.current = {
            active: true,
            id: nextStop.id,
            progress: lockedProgress,
            targetY,
            timeoutId: window.setTimeout(() => {
              scrollLockRef.current = {
                ...scrollLockRef.current,
                active: false,
                id: null,
                timeoutId: null,
              };
              releasedStopIdsRef.current.add(nextStop.id);
              setReleasedStopIds((current) =>
                current.includes(nextStop.id)
                  ? current
                  : [...current, nextStop.id],
              );
              setActiveStopId(null);
            }, stopDurationMs),
          };

          setActiveStopId(nextStop.id);
          applyProgress(lockedProgress);
          window.scrollTo({ top: targetY, behavior: "auto" });
          return;
        }
      }

      applyProgress(nextProgress);
    };

    const scheduleScrollUpdate = () => {
      if (frameId !== null) {
        return;
      }

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        updateScrollProgress();
      });
    };

    scheduleScrollUpdate();
    window.addEventListener("scroll", scheduleScrollUpdate, {
      passive: true,
    });
    window.addEventListener("resize", scheduleScrollUpdate);

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", scheduleScrollUpdate);
    };
  }, [firstMilestoneId, lastMilestoneId, sceneData]);

  return (
    <>
      <section
        ref={heroRef}
        className="drive-hero-fullscreen"
        style={{
          minHeight: `calc(100vh + ${calculateScrollRunway(
            sceneData.roadTravelDistance,
            {
              isMobile: isMobileViewport,
            },
          )}px)`,
        }}
      >
        <div ref={stageRef} className="drive-hero-stage relative">
          <DriveExperience
            progressRef={progressRef}
            sceneData={sceneData}
            reducedMotion={prefersReducedMotion}
            onImpact={handleImpact}
            activeStopId={activeStopId}
            signalStateById={signalStateById}
          />

          <div className="pointer-events-none absolute inset-0 z-[3] flex flex-col justify-between p-3 pt-24 sm:p-6 sm:pt-28 lg:p-9 lg:pt-32">
            <div className="enter-fade pointer-events-auto max-w-[22rem] rounded-[22px] border border-white/14 bg-[rgba(11,20,36,0.62)] p-4 shadow-panel backdrop-blur-[12px] sm:p-5">
              <h1 className="m-0 font-display text-lg leading-snug tracking-[-0.02em] text-white sm:text-xl">
                Aymen Ferchichi
              </h1>
              <p className="m-0 mt-1 text-sm leading-6 text-white/75">
                Technical Delivery Manager &amp; UI/UX Lead
              </p>
              <p className="m-0 mt-3 flex items-start gap-2.5 border-t border-white/10 pt-3 text-sm leading-6 text-white">
                <Mouse
                  size={18}
                  className="mt-0.5 shrink-0 text-brand-200"
                  aria-hidden="true"
                />
                <span>
                  Scroll to drive along the road. The car stops at each
                  milestone of my career.
                </span>
              </p>
            </div>

            <div className="mt-auto hidden justify-start sm:flex">
              <div className="enter-fade pointer-events-auto w-full max-w-[390px] rounded-[26px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.14),rgba(11,20,36,0.52))] p-5 shadow-panel backdrop-blur-[14px]">
                <div>
                  <span className="block text-[0.78rem] font-semibold uppercase tracking-[0.2em] text-brand-200">
                    Journey progress
                  </span>
                  <div
                    className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                    aria-label="Journey progress"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow="0"
                    ref={progressTrackRef}
                  >
                    <div
                      ref={progressBarRef}
                      className="h-full origin-left rounded-full bg-gradient-to-r from-brand-100 to-brand-300"
                      style={{ transform: "scaleX(0.03)" }}
                    />
                  </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-white/10 pt-5">
                  <p className="m-0 text-base leading-8 text-white">
                    Each stop is a chapter: freelance beginnings, co-founding an
                    agency, AI integration, team leadership, and e-commerce
                    delivery.
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                    <div className="rounded-[24px] border border-white/8 bg-white/[0.04] p-4">
                      <span className="block text-[0.72rem] uppercase tracking-[0.18em] text-white/60">
                        Journey stops
                      </span>
                      <strong className="mt-2 block font-display text-3xl tracking-[-0.04em] text-white">
                        {sceneData.allMilestones.length}
                      </strong>
                    </div>
                    <div className="rounded-[24px] border border-white/8 bg-white/[0.04] p-4">
                      <span className="block text-[0.72rem] uppercase tracking-[0.18em] text-white/60">
                        Focus
                      </span>
                      <strong className="mt-2 block text-lg leading-7 text-white">
                        Delivery leadership, full-stack builds, and UI/UX
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-4 inset-x-3 z-[2] flex justify-center sm:bottom-8 sm:right-8 sm:left-auto sm:justify-end">
            <Link
              className={`pointer-events-auto inline-flex min-h-11 items-center justify-center rounded-full border border-white/14 bg-[rgba(11,20,36,0.62)] px-5 text-sm font-medium text-white shadow-panel backdrop-blur-[12px] transition duration-300 hover:-translate-y-0.5 hover:text-brand-200 sm:min-h-12 ${
                isSkipVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-3 opacity-0"
              }`}
              to="/portfolio"
            >
              Skip to the work
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;
