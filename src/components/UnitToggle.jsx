import { useAppData } from "../context/useAppData";
import RubberSegment from "./reactbits/RubberSegment";
import "./UnitToggle.css";

export default function UnitToggle() {
  const { unit, setUnit } = useAppData();
  return (
    <RubberSegment
      className="unit-toggle"
      aria-label="Weight unit"
      items={["kg", "lb"]}
      value={unit}
      onChange={setUnit}
      size="lg"
      radius={10}
      inset={4}
      trackColor="var(--bar-item)"
      thumbColor="var(--bar-solid)"
      textColor="var(--bar-text)"
      activeTextColor="var(--bar-on-solid)"
    />
  );
}
