import "./Logo.css";

// A loaded sleeve, the same drawing as on the week page
export default function Logo() {
  return (
    <span className="logo">
      <svg aria-hidden="true" width="38" height="32" viewBox="0 0 38 32">
        <rect y="13.5" width="38" height="5" rx="2.5" fill="#a5b1b8" />
        <rect x="5" y="0" width="9" height="32" rx="2.5" fill="#c4222b" />
        <rect x="16" y="3" width="8" height="26" rx="2.5" fill="#f5b81f" />
        <rect x="26" y="7" width="6" height="18" rx="2" fill="#fbfcfc" />
      </svg>
      <span className="logo__text">PRchive</span>
    </span>
  );
}
