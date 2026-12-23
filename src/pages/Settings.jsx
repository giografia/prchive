import { useRef, useState } from "react";
import Renewal from "../components/Renewal";
import Segments from "../components/Segments";
import UnitToggle from "../components/UnitToggle";
import { useAppData } from "../context/useAppData";
import { buildBackup, parseBackup } from "../data/backup";
import { BARS } from "../data/plates";
import { loadBackupFields } from "../data/restore";
import { todayISO } from "../data/sessions";
import { getThemeChoice, setThemeChoice } from "../utils/theme";
import { usePageTitle } from "../utils/title";
import "./Settings.css";

const THEMES = [
  { value: "system", label: "Same as device" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

function Setting({ title, hint, children }) {
  return (
    <div className="setting">
      <div>
        <h3>{title}</h3>
        {hint && <p className="muted">{hint}</p>}
      </div>
      <div className="setting__control">{children}</div>
    </div>
  );
}

export default function Settings() {
  const data = useAppData();
  const { unit, bar, setBar, rest, sessions, replaceData, clearTraining } =
    data;
  const [theme, setTheme] = useState(getThemeChoice);
  const [message, setMessage] = useState(null);
  const [pending, setPending] = useState(null);
  const [erasing, setErasing] = useState(false);
  const fileRef = useRef(null);
  usePageTitle("Settings");

  function download() {
    const url = URL.createObjectURL(
      new Blob([buildBackup(data)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `prchive-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function restore(fields) {
    replaceData(fields);
    setPending(null);
    setMessage(
      `Backup restored, ${fields.sessions.length} ${fields.sessions.length === 1 ? "session" : "sessions"}.`,
    );
  }

  async function readFile(e) {
    const file = e.target.files[0];
    e.target.value = ""; // so the same file can be picked again
    if (!file) return;
    setPending(null);
    setMessage(null);
    const result = parseBackup(await file.text());
    if (result.error) return setMessage(result.error);
    const fields = loadBackupFields(result.data);
    // nothing to lose, no need to ask
    if (sessions.length === 0) restore(fields);
    else setPending(fields);
  }

  return (
    <section className="settings">
      <header className="page-head">
        <h1>Settings</h1>
      </header>

      <h2>Training</h2>
      <Setting title="Weight unit" hint="Past sessions convert too.">
        <UnitToggle />
      </Setting>
      <Setting title="Bar" hint="Used to work out which plates to load.">
        <Segments
          label="Bar"
          options={Object.entries(BARS).map(([value, w]) => ({
            value,
            label: `${w[unit]} ${unit}`,
          }))}
          value={bar}
          onChange={setBar}
        />
      </Setting>
      <Setting
        title="Sound when rest ends"
        hint="Also vibrates on phones that support it."
      >
        <Segments
          label="Sound when rest ends"
          options={[
            { value: true, label: "On" },
            { value: false, label: "Off" },
          ]}
          value={rest.sound}
          onChange={rest.setSound}
        />
      </Setting>
      <Setting title="Appearance">
        <Segments
          label="Appearance"
          options={THEMES}
          value={theme}
          onChange={(value) => {
            setThemeChoice(value);
            setTheme(value);
          }}
        />
      </Setting>

      <h2>Gym membership</h2>
      <Renewal />

      <h2>Your data</h2>
      <Setting
        title="Backup"
        hint="Everything lives in this browser only. A backup file keeps it safe and moves it to another device."
      >
        <div className="setting__buttons">
          <button type="button" className="btn" onClick={download}>
            Download backup
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => fileRef.current.click()}
          >
            Restore backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={readFile}
          />
        </div>
      </Setting>
      <div aria-live="polite">
        {message && <p className="form-error">{message}</p>}
        {pending && (
          <div className="settings__confirm">
            <p>
              This replaces the {sessions.length} sessions here with{" "}
              {pending.sessions.length} from the file.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => restore(pending)}
            >
              Replace with backup
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setPending(null)}
            >
              Keep what's here
            </button>
          </div>
        )}
      </div>
      <Setting
        title="Start over"
        hint="Erases your split, exercises and sessions. Settings and membership stay."
      >
        {erasing ? (
          <div className="setting__buttons">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                clearTraining();
                setErasing(false);
                setMessage("Training data erased.");
              }}
            >
              Erase {sessions.length} sessions
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setErasing(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="btn"
            onClick={() => setErasing(true)}
          >
            Erase training data
          </button>
        )}
      </Setting>
    </section>
  );
}
