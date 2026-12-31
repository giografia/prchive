import { REST_MAX, REST_MIN, REST_STEP, formatClock } from "../data/restTimer";
import Icon from "./Icon";
import "./RestSettings.css";

export default function RestSettings({ seconds, onChange }) {
  return (
    <div className="rest-settings">
      <span className="rest-settings__label">Rest between sets</span>

      <div className="rest-settings__stepper">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(-REST_STEP)}
          disabled={seconds <= REST_MIN}
          aria-label="Shorter rest"
        >
          <Icon name="minus" />
        </button>
        <span className="rest-settings__value" key={seconds}>
          {formatClock(seconds)}
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onChange(REST_STEP)}
          disabled={seconds >= REST_MAX}
          aria-label="Longer rest"
        >
          <Icon name="plus" />
        </button>
      </div>
    </div>
  );
}
