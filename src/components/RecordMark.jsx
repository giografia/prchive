// Three white lights, what the referees show for a good lift.
export default function RecordMark({ children = "Record" }) {
  return (
    <span className="record-mark">
      <span className="record-mark__lights" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      {children}
    </span>
  );
}
