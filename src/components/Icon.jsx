const PATHS = {
  week: "M4 6v12M8 9v9M12 4v14M16 9v9M20 6v12",
  log: "M5 19l1-4L16.5 4.5l3 3L9 18z",
  records: "M2 12h4M18 12h4M6 6v12M9 4v16M15 4v16M18 6v12M9 12h6",
  archive: "M4 5h16v5H4zM4 14h16v5H4zM10 7.5h4M10 16.5h4",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  close: "M6 6l12 12M18 6L6 18",
  check: "M5 12.5l4.5 4.5L19 7",
  up: "M12 19V6M6 11.5L12 5.5l6 6",
  down: "M12 5v13M6 12.5l6 6 6-6",
  edit: "M5 19l1-4L16.5 4.5l3 3L9 18z",
  minus: "M6 12h12",
  plus: "M6 12h12M12 6v12",
  back: "M19 12H6M11.5 6l-6 6 6 6",
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
