import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { formatRenewal } from "../data/subscription";
import "./RenewalPopup.css";

function getCopy(daysLeft, date) {
  if (daysLeft <= 1) {
    return {
      title: `Your gym membership ends ${daysLeft === 0 ? "today" : "tomorrow"}`,
      body: "Renew it now to keep your access.",
    };
  }
  return {
    title: `Your gym membership ends in ${daysLeft} days`,
    body: `Renew it by ${date} to keep your access.`,
  };
}

export default function RenewalPopup({ reminder, date, onClose }) {
  const ref = useRef(null);
  const copy = getCopy(reminder.daysLeft, formatRenewal(date));

  // showModal keeps focus inside and closes on Escape by itself
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="renewal-popup"
      aria-labelledby="renewal-popup-title"
      onCancel={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="renewal-popup__content">
        <h2 id="renewal-popup-title">{copy.title}</h2>
        <p>{copy.body}</p>
        <div className="renewal-popup__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={onClose}
            autoFocus
          >
            Got it
          </button>
          <Link to="/settings" className="btn" onClick={onClose}>
            Change the date
          </Link>
        </div>
      </div>
    </dialog>
  );
}
