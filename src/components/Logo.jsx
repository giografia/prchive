// The end of a loaded bar: red, blue, yellow, then the sleeve.
export default function Logo() {
  return (
    <span className="logo">
      <svg aria-hidden="true" width="34" height="32" viewBox="0 0 34 32">
        <path className="steel" d="M0 14h34v4H0z" />
        <rect className="plate--red" x="5" width="7" height="32" rx="1.5" />
        <rect className="plate--blue" x="13.5" width="6" height="32" rx="1.5" />
        <rect
          className="plate--yellow"
          x="21"
          y="4"
          width="5"
          height="24"
          rx="1.5"
        />
      </svg>
      <span className="logo__text">PRchive</span>
    </span>
  );
}
