import { useId, useState } from "react";
import Icon from "./Icon";
import "./FormField.css";

export default function FormField({ label, valid, hint, strict, ...props }) {
  const [left, setLeft] = useState(false);
  const hintId = useId();
  const wrong = valid === false && (left || strict);
  const state = wrong ? "wrong" : valid ? "right" : "neutral";

  return (
    <div className={`form-field form-field--${state}`}>
      <label>
        <span>{label}</span>
        <span className="form-field__box">
          <input
            {...props}
            className="field"
            onBlur={(e) => setLeft(e.target.value !== "")}
            aria-invalid={wrong}
            aria-describedby={wrong && hint ? hintId : undefined}
          />
          {state !== "neutral" && (
            <Icon name={wrong ? "close" : "check"} size={22} />
          )}
        </span>
      </label>
      {wrong && hint && (
        <p id={hintId} className="form-field__hint">
          {hint}
        </p>
      )}
    </div>
  );
}
