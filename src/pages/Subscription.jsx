import { useRef, useState } from "react";
import { useAppData } from "../context/useAppData";
import {
  REMINDER_OPTIONS,
  daysUntil,
  displayToISO,
  formatRenewal,
  isoToDisplay,
  maskDate,
} from "../data/subscription";
import CountUp from "../components/reactbits/CountUp";
import SquishSwitch from "../components/reactbits/SquishSwitch";
import { gsap, reducedMotion, useGSAP } from "../utils/motion";
import useReveal from "../utils/useReveal";
import "./Subscription.css";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

const TRACK_DAYS = 14;

// The last two weeks before renewal, with a block on every reminder day
function Track({ daysLeft, remindDaysBefore }) {
  const days = Array.from({ length: TRACK_DAYS + 1 }, (_, i) => TRACK_DAYS - i);
  return (
    <div className="track" aria-hidden="true">
      {days.map((d) => {
        const classes = ["track__day"];
        if (REMINDER_OPTIONS.includes(d)) classes.push("track__day--option");
        if (remindDaysBefore.includes(d)) classes.push("track__day--on");
        if (d === 0) classes.push("track__day--end");
        if (d === daysLeft) classes.push("track__day--today");
        return (
          <span key={d} className={classes.join(" ")}>
            {(REMINDER_OPTIONS.includes(d) || d === TRACK_DAYS) && <b>{d}</b>}
            {d === 0 && <b>Renews</b>}
            {d === daysLeft && <i>Today</i>}
          </span>
        );
      })}
    </div>
  );
}

export default function Subscription() {
  const { subscription, setRenewalDate, toggleReminder } = useAppData();
  const { renewalDate, remindDaysBefore } = subscription;
  const daysLeft = daysUntil(renewalDate);
  const [text, setText] = useState(() => isoToDisplay(renewalDate));
  const invalid = text.length === 10 && displayToISO(text) === null;

  function handleDateChange(e) {
    const next = maskDate(e.target.value);
    setText(next);
    if (next === "") {
      setRenewalDate("");
      return;
    }
    const iso = displayToISO(next);
    if (iso) setRenewalDate(iso);
  }

  // leaving the field half-typed puts the last valid date back
  function handleDateBlur() {
    if (displayToISO(text) === null) setText(isoToDisplay(renewalDate));
  }

  let counter;
  if (daysLeft === null) {
    counter = {
      value: "No date",
      label: "Add your renewal date to start the countdown.",
    };
  } else if (daysLeft < 0) {
    counter = {
      value: "Passed",
      label: `${plural(-daysLeft, "day")} ago. Set the next renewal date.`,
    };
  } else if (daysLeft === 0) {
    counter = { value: "Today", label: "Your subscription renews today" };
  } else {
    counter = {
      value: String(daysLeft),
      label: `${daysLeft === 1 ? "day" : "days"} until renewal`,
    };
  }

  const earliest = remindDaysBefore.length
    ? Math.max(...remindDaysBefore)
    : null;
  let hint;
  if (earliest === null) {
    hint = "Reminders are off. Turn one on to get reminded of renewal.";
  } else if (!renewalDate) {
    hint = "Set a renewal date to start reminders.";
  } else {
    hint = `You'll see a popup every time you open PRchive, from ${plural(earliest, "day")} before renewal until the expiration.`;
  }

  const pageRef = useRef(null);
  useReveal(pageRef, ".subscription__settings > div");
  // reminder blocks slide on from the open end of the bar
  useGSAP(
    () => {
      if (reducedMotion()) return;
      gsap.from(".track__day--option", {
        x: 220,
        opacity: 0,
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.08,
        clearProps: "transform,opacity",
      });
    },
    { scope: pageRef },
  );

  return (
    <section className="subscription" ref={pageRef}>
      <header className="page-head">
        <h1 className="page-title">Subscription</h1>
      </header>

      <div className="renewal">
        <div>
          <p className="renewal__counter">
            {daysLeft > 0 ? (
              <CountUp to={daysLeft} mode="roll" duration={0.9} />
            ) : (
              counter.value
            )}
          </p>
          <p className="renewal__label">{counter.label}</p>
          {renewalDate && (
            <p className="renewal__date">{formatRenewal(renewalDate)}</p>
          )}
        </div>
        <Track daysLeft={daysLeft} remindDaysBefore={remindDaysBefore} />
      </div>

      <div className="subscription__settings">
        <div>
          <label className="subscription__label" htmlFor="renewal-date">
            Renewal date
          </label>
          <input
            id="renewal-date"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="DD/MM/YYYY"
            maxLength={10}
            className="field"
            value={text}
            onChange={handleDateChange}
            onBlur={handleDateBlur}
            aria-invalid={invalid}
            aria-describedby={invalid ? "renewal-date-error" : undefined}
          />
          {invalid && (
            <p
              id="renewal-date-error"
              className="subscription__error"
              role="alert"
            >
              That date doesn't exist. Check the day and month.
            </p>
          )}
        </div>

        <div>
          <h2 className="subscription__label">Remind me</h2>
          <ul className="subscription__toggles">
            {REMINDER_OPTIONS.map((days) => (
              <li key={days}>
                <SquishSwitch
                  checked={remindDaysBefore.includes(days)}
                  onChange={() => toggleReminder(days)}
                  label={`${plural(days, "day")} before`}
                  width={60}
                  height={34}
                  trackColor="var(--steel)"
                  trackOnColor="var(--solid)"
                  thumbColor="var(--panel)"
                  thumbOnColor="var(--panel)"
                />
              </li>
            ))}
          </ul>
          <p className="subscription__hint">{hint}</p>
        </div>
      </div>
    </section>
  );
}
