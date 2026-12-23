import { useState, useSyncExternalStore } from "react";
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router";
import { useAppData } from "../context/useAppData";
import { getReminder } from "../data/subscription";
import { isWritable, subscribeWritable } from "../storage";
import Icon from "./Icon";
import Logo from "./Logo";
import RenewalPopup from "./RenewalPopup";
import RestBar from "./RestBar";
import "./AppLayout.css";

const tabs = [
  { to: "/", label: "Week", icon: "week" },
  { to: "/log", label: "Log", icon: "log" },
  { to: "/progress", label: "Records", icon: "records" },
  { to: "/archive", label: "Archive", icon: "archive" },
  { to: "/settings", label: "Settings", icon: "settings" },
];

export default function AppLayout() {
  const { subscription, rest, isExample, clearTraining } = useAppData();
  const reminder = getReminder(subscription);
  const [popupOpen, setPopupOpen] = useState(() => reminder !== null);
  const writable = useSyncExternalStore(subscribeWritable, isWritable);
  const resting = rest.endsAt !== null;

  return (
    <div className={"app" + (resting ? " app--resting" : "")}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="app-header">
        <Link to="/" className="logo-link" aria-label="PRchive, this week">
          <Logo />
        </Link>
        <nav className="app-nav" aria-label="Main">
          {tabs.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === "/"} className="nav-tab">
              <span className="nav-tab__icon">
                <Icon name={icon} size={22} />
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      {!writable && (
        <p className="app-notice" role="alert">
          This browser isn't letting PRchive save. What you log now is lost when
          you close the page. Private browsing or full storage is the usual
          cause.
        </p>
      )}
      {isExample && (
        <div className="app-notice">
          <p>You're looking at made-up example data.</p>
          <button type="button" className="link-btn" onClick={clearTraining}>
            Clear it and start your own
          </button>
        </div>
      )}

      <main className="app-main" id="main" tabIndex={-1}>
        <Outlet />
      </main>

      {resting && (
        <RestBar
          key={rest.startedAt}
          startedAt={rest.startedAt}
          endsAt={rest.endsAt}
          sound={rest.sound}
          onShift={rest.shift}
          onSkip={rest.skip}
        />
      )}
      {popupOpen && reminder && (
        <RenewalPopup
          reminder={reminder}
          date={subscription.renewalDate}
          onClose={() => setPopupOpen(false)}
        />
      )}
      {/* a fresh load always has the key "default", whatever the page */}
      <ScrollRestoration
        getKey={({ key, pathname }) => (key === "default" ? pathname : key)}
      />
    </div>
  );
}
