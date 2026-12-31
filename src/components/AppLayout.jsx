import { NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useAppData } from "../context/useAppData";
import { getReminder } from "../data/subscription";
import { cursorEffects, gsap, reducedMotion, useGSAP } from "../utils/motion";
import { markNavigation } from "../utils/viewTransition";
import Backdrop from "./Backdrop";
import PageLink from "./PageLink";
import RenewalPopup from "./RenewalPopup";
import Icon from "./Icon";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import UnitToggle from "./UnitToggle";
import "./AppLayout.css";

const tabs = [
  { to: "/split", label: "Split", icon: "split" },
  { to: "/log", label: "Log", icon: "log" },
  { to: "/progress", label: "Progress", icon: "progress" },
  { to: "/subscription", label: "Subscription", icon: "subscription" },
];

export default function AppLayout() {
  const { pathname } = useLocation();
  const [splitPath, setSplitPath] = useState("/split");
  const onSplit = pathname === "/split" || pathname.startsWith("/split/");
  if (onSplit && pathname !== splitPath) setSplitPath(pathname);
  const { subscription } = useAppData();
  const reminder = getReminder(subscription);
  const [popupOpen, setPopupOpen] = useState(() => reminder !== null);

  const railRef = useRef(null);

  // The floor in the sidebar trails behind the page as you scroll,
  // and the flecks near the cursor light up
  useGSAP(
    (context, contextSafe) => {
      if (reducedMotion()) return;
      const rail = railRef.current;
      const shift = gsap.quickTo(rail, "--floor", {
        duration: 0.8,
        ease: "power3.out",
      });
      const onScroll = contextSafe(() => shift(window.scrollY * -0.35));
      const onMove = (e) => {
        const box = rail.getBoundingClientRect();
        rail.style.setProperty("--mx", `${e.clientX - box.left}px`);
        rail.style.setProperty("--my", `${e.clientY - box.top}px`);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      if (cursorEffects()) rail.addEventListener("pointermove", onMove);
      return () => {
        window.removeEventListener("scroll", onScroll);
        rail.removeEventListener("pointermove", onMove);
      };
    },
    { scope: railRef },
  );

  return (
    <div className="shell">
      <Backdrop />
      <header className="rail" ref={railRef}>
        <PageLink to="/split" className="rail__logo" aria-label="PRchive home">
          <Logo />
        </PageLink>
        <nav className="rail__nav" aria-label="Main">
          {tabs.map((tab) => {
            const active = pathname.startsWith(tab.to);
            return (
              <NavLink
                key={tab.to}
                to={tab.to === "/split" ? splitPath : tab.to}
                viewTransition
                onClick={() => markNavigation(pathname, tab.to)}
                className={"rail__tab" + (active ? " active" : "")}
              >
                {active && (
                  <motion.span
                    layoutId="rail-active"
                    className="rail__active"
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
                <Icon name={tab.icon} />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </nav>
        <div className="rail__tools">
          <UnitToggle />
          <ThemeToggle />
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <ScrollRestoration />
      {popupOpen && reminder && (
        <RenewalPopup
          reminder={reminder}
          date={subscription.renewalDate}
          onClose={() => setPopupOpen(false)}
        />
      )}
    </div>
  );
}
