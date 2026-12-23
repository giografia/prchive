import { useAppData } from "../context/useAppData";
import {
  REMINDER_OPTIONS,
  daysUntil,
  formatRenewal,
} from "../data/subscription";
import "./Renewal.css";

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

export default function Renewal() {
  const { subscription, setRenewalDate, toggleReminder } = useAppData();
  const { renewalDate, remindDaysBefore } = subscription;
  const daysLeft = daysUntil(renewalDate);

  let status = "Set the date and PRchive reminds you before it runs out.";
  if (daysLeft !== null) {
    const date = formatRenewal(renewalDate);
    if (daysLeft < 0)
      status = `Ended ${plural(-daysLeft, "day")} ago. Set the next date after you renew.`;
    else if (daysLeft === 0) status = "Ends today.";
    else status = `${plural(daysLeft, "day")} left, until ${date}.`;
  }

  return (
    <>
      <div className="setting">
        <div>
          <h3>
            <label htmlFor="renewal-date">Renewal date</label>
          </h3>
          <p className="muted">{status}</p>
        </div>
        <div className="setting__control">
          <input
            id="renewal-date"
            type="date"
            className="field renewal__date"
            value={renewalDate}
            onChange={(e) => setRenewalDate(e.target.value)}
          />
        </div>
      </div>
      <div className="setting">
        <div>
          <h3>Remind me</h3>
          <p className="muted">
            {remindDaysBefore.length === 0
              ? "Reminders are off."
              : `Shows when you open the app, from ${plural(Math.max(...remindDaysBefore), "day")} before.`}
          </p>
        </div>
        <div className="setting__control renewal__days">
          {REMINDER_OPTIONS.map((days) => (
            <label key={days}>
              <input
                type="checkbox"
                checked={remindDaysBefore.includes(days)}
                onChange={() => toggleReminder(days)}
              />
              {plural(days, "day")} before
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
