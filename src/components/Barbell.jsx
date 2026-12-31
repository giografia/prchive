import "./Barbell.css";

const ORDER = ["red", "blue", "yellow", "green", "white", "iron", "empty"];

// Side view: one plate per exercise, heaviest against the collar.
export default function Barbell({ items }) {
  const loaded = [...items].sort(
    (a, b) => ORDER.indexOf(a.tone) - ORDER.indexOf(b.tone),
  );
  return (
    <span className="barbell" aria-hidden="true">
      <span className="barbell__collar" />
      {loaded.map((item) => (
        <span key={item.id} className="barbell__plate" data-tone={item.tone} />
      ))}
    </span>
  );
}
