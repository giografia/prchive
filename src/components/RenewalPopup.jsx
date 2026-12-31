import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { formatRenewal } from "../data/subscription";
import "./RenewalPopup.css";

function getCopy({ daysLeft, level }, date) {
  if (level === "urgent") {
    return {
      title: daysLeft === 0 ? "Expires today" : "Expires tomorrow",
      body: "Renew your gym subscription now so you don't lose access.",
    };
  }
  if (level === "soon") {
    return {
      title: `Expires in ${daysLeft} days`,
      body: `Your gym subscription expires on ${date}. Don't forget to renew it.`,
    };
  }
  return {
    title: "Expiring soon",
    body: `Your gym subscription expires in ${daysLeft} days, on ${date}.`,
  };
}

export default function RenewalPopup({ reminder, date, onClose }) {
  const copy = getCopy(reminder, formatRenewal(date));

  const ref = useRef(null);

  // a native dialog keeps focus inside and closes on Escape by itself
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
        <h2 id="renewal-popup-title" className="renewal-popup__title">
          {copy.title}
        </h2>
        <p className="renewal-popup__body">{copy.body}</p>
        <div className="renewal-popup__actions">
          <button type="button" className="btn" onClick={onClose} autoFocus>
            Got it
          </button>
          <Link to="/subscription" className="btn btn--quiet" onClick={onClose}>
            Open subscription
          </Link>
        </div>
      </div>
    </dialog>
  );
}
