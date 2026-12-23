import { useAppData } from "../context/useAppData";
import Segments from "./Segments";

const OPTIONS = [
  { value: "kg", label: "kg" },
  { value: "lb", label: "lb" },
];

export default function UnitToggle() {
  const { unit, setUnit } = useAppData();
  return (
    <Segments
      label="Weight unit"
      options={OPTIONS}
      value={unit}
      onChange={setUnit}
    />
  );
}
