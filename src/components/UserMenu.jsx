import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/auth";
import Icon from "./Icon";
import PageLink from "./PageLink";
import "./UserMenu.css";

//new pages get a line here: Settings, Stats, Friends...
const LINKS = [{ to: "/account", label: "My profile", icon: "account" }];

// "john.doe@mail.com" -> "JD", "john@mail.com" -> "JO"
function initials(email) {
  const [first, second] = email
    .split("@")[0]
    .split(/[^\p{L}\d]+/u)
    .filter(Boolean);
  const letters = second ? first[0] + second[0] : (first ?? "?").slice(0, 2);
  return letters.toUpperCase();
}

export default function UserMenu() {
  const { user, logOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  // a click anywhere else or Escape closes the menu
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => {
      if (!menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function handleLogOut() {
    try {
      await logOut();
      setOpen(false);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="user-menu" ref={menuRef} data-open={open}>
      <button
        ref={buttonRef}
        type="button"
        className="user-menu__button"
        aria-label="Your account"
        aria-expanded={open}
        aria-controls="user-menu-panel"
        onClick={() => {
          setOpen(!open);
          setError(null);
        }}
      >
        {user ? initials(user.email) : <Icon name="account" />}
      </button>

      <div className="user-menu__panel" id="user-menu-panel">
        <p className="user-menu__who">{user ? user.email : "Not logged in"}</p>
        {user ? (
          <>
            {LINKS.map((link) => (
              <PageLink
                key={link.to}
                to={link.to}
                className="user-menu__item"
                onClick={() => setOpen(false)}
              >
                <Icon name={link.icon} />
                {link.label}
              </PageLink>
            ))}
            <button
              type="button"
              className="user-menu__item"
              onClick={handleLogOut}
            >
              <Icon name="logout" />
              Log out
            </button>
          </>
        ) : (
          <PageLink
            to="/account"
            className="user-menu__item"
            onClick={() => setOpen(false)}
          >
            <Icon name="account" />
            Log in
          </PageLink>
        )}
        {error && (
          <p className="user-menu__error" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
