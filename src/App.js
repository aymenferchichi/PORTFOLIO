import "./styles/scene.css";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import clsx from "clsx";

// Route-level splitting keeps three.js and the 3D scene out of the other pages.
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const JourneyDetailPage = lazy(() => import("./pages/JourneyDetailPage"));
const PortfolioPage = lazy(() => import("./pages/PortfolioPage"));

function RouteFallback({ isHomePage }) {
  if (isHomePage) {
    return <div className="drive-stage-fallback relative h-screen" aria-hidden="true" />;
  }

  return (
    <div className="min-h-screen space-y-6 pt-6" aria-busy="true">
      <div className="h-10 w-48 animate-pulse rounded-full bg-white/70" />
      <div className="h-72 animate-pulse rounded-[30px] bg-white/70" />
    </div>
  );
}

const navigationItems = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  { label: "Portfolio", to: "/portfolio" },
  { label: "Contact", to: "/contact" },
];

function getNavLinkClassName(isActive) {
  return clsx(
    "inline-flex min-h-10 items-center justify-center rounded-full px-4 text-sm font-medium transition duration-300",
    isActive
      ? "bg-brand-300/45 text-sand-50 shadow-[0_10px_26px_rgba(40,52,74,0.12)]"
      : "text-sand-50 hover:bg-white/80 hover:text-sand-50",
  );
}

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return null;
}

function AppLayout() {
  const location = useLocation();
  const isHomePage = location.pathname === "/";
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-shell-gradient text-sand-50">
      <ScrollToTop />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(255,255,255,0.5),transparent_24%),radial-gradient(circle_at_78%_18%,rgba(141,183,177,0.16),transparent_24%),linear-gradient(180deg,transparent,rgba(255,253,248,0.08))]" />
      {!isHomePage ? (
        <>
          <div
            className="pointer-events-none absolute left-[-10rem] top-32 h-80 w-80 rounded-full bg-[rgba(242,211,162,0.42)] blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute right-[-9rem] top-[26rem] h-80 w-80 rounded-full bg-[rgba(141,183,177,0.18)] blur-3xl"
            aria-hidden="true"
          />
        </>
      ) : null}

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4 lg:px-10">
        <div className="mx-auto max-w-[1440px]">
          <div className="rounded-[22px] border border-sand-200/26 bg-white/90 px-3 py-2.5 shadow-panel backdrop-blur-[16px] sm:rounded-[28px] sm:px-5 sm:py-3">
            <nav
              className="flex flex-wrap items-center gap-4"
              aria-label="Primary"
            >
              <NavLink className="flex min-w-0 items-center gap-4" to="/">
                <div className="relative">
                  <div className="absolute inset-0 rounded-[20px] bg-gradient-to-br from-brand-200/55 to-brand-300/55 blur-lg" />
                  <img
                    className="relative h-11 w-11 rounded-[16px] border border-sand-200/24 object-cover sm:h-14 sm:w-14 sm:rounded-[20px]"
                    src={process.env.PUBLIC_URL + "/logo.png"}
                    alt="Aymen Ferchichi logo"
                    width="56"
                    height="56"
                    decoding="async"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-sand-50 sm:text-sm">
                    Aymen Ferchichi
                  </p>
                  <p className="hidden truncate text-sm text-sand-100 sm:block">
                    Technical Delivery Manager &amp; UI/UX Lead
                  </p>
                </div>
              </NavLink>

              <div className="ml-auto hidden items-center gap-1.5 rounded-full border border-sand-200/26 bg-white/86 p-1 md:flex">
                {navigationItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) => getNavLinkClassName(isActive)}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </div>

              <NavLink
                className="ml-2 hidden min-h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-brand-300 via-brand-200 to-brand-100 px-4 text-sm font-semibold text-sand-50 shadow-glow transition duration-300 hover:-translate-y-0.5 lg:inline-flex"
                to="/contact"
              >
                Let's talk
                <ArrowUpRight size={15} aria-hidden="true" />
              </NavLink>

              <button
                type="button"
                className="ml-auto inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand-200/26 bg-white/86 text-sand-50 md:hidden"
                aria-expanded={isMenuOpen}
                aria-label={
                  isMenuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                onClick={() => setIsMenuOpen((current) => !current)}
              >
                {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>

              {isMenuOpen ? (
                <div className="menu-drop basis-full md:hidden">
                  <div className="mt-4 grid gap-3 border-t border-sand-200/24 pt-4">
                    {navigationItems.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                          clsx(
                            "rounded-[22px] border px-4 py-3 text-sm font-medium transition",
                            isActive
                              ? "border-brand-100/35 bg-brand-300/36 text-sand-50"
                              : "border-sand-200/24 bg-white/78 text-sand-50",
                          )
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : null}
            </nav>
          </div>
        </div>
      </header>

      <main
        className={clsx(
          "relative z-10",
          isHomePage
            ? ""
            : "px-4 pb-20 pt-22 sm:px-6 sm:pb-24 sm:pt-24 lg:px-10 lg:pt-28",
        )}
      >
        <div className={clsx(isHomePage ? "" : "mx-auto max-w-[1380px]")}>
          <Suspense fallback={<RouteFallback isHomePage={isHomePage} />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<Navigate to="/contact" replace />} />
              <Route path="/journey/:slug" element={<JourneyDetailPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </div>
      </main>

      {!isHomePage ? (
        <footer className="relative z-10 bg-[#0d1726] px-4 py-10 text-white sm:px-6 lg:px-10">
          <div className="mx-auto grid max-w-[1380px] gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div className="space-y-3">
              <p className="m-0 font-display text-2xl tracking-[-0.03em]">
                Aymen Ferchichi
              </p>
              <p className="m-0 max-w-[52ch] text-sm leading-7 text-white/70">
                Technical Delivery Manager &amp; UI/UX Lead. Based in Ariana,
                Tunisia, working remotely in English, French, and Arabic.
              </p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm font-semibold">
                <a
                  className="inline-flex items-center gap-1.5 transition hover:text-brand-200"
                  href="mailto:aymenferchichi1305@gmail.com"
                >
                  aymenferchichi1305@gmail.com
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
                <a
                  className="inline-flex items-center gap-1.5 transition hover:text-brand-200"
                  href="https://github.com/aymenferchichi"
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-4 md:text-right">
              <nav
                className="flex flex-wrap gap-x-5 gap-y-2 text-sm md:justify-end"
                aria-label="Footer"
              >
                {navigationItems.map((item) => (
                  <NavLink
                    key={item.to}
                    className="text-white/80 transition hover:text-white"
                    to={item.to}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <p className="m-0 text-xs text-white/50">
                © {new Date().getFullYear()} Aymen Ferchichi
              </p>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
