import { Link } from "react-router";
import DayEditor from "../components/DayEditor";
import { useAppData } from "../context/useAppData";
import { DAYS } from "../data/split";
import { usePageTitle } from "../utils/title";

export default function EditSplit() {
  const { exercises } = useAppData();
  usePageTitle("Edit split");
  return (
    <>
      <header className="page-head">
        <div>
          <h1>Edit split</h1>
          <p>Changes save as you make them. Past sessions stay as they were.</p>
        </div>
        <Link to="/" className="btn btn--primary">
          Done
        </Link>
      </header>
      <datalist id="known-exercises">
        {exercises.map((ex) => (
          <option key={ex.id} value={ex.name} />
        ))}
      </datalist>
      <div className="day-editors">
        {DAYS.map((day) => (
          <DayEditor key={day} day={day} />
        ))}
      </div>
    </>
  );
}
