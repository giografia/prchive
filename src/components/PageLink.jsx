import { Link, useLocation } from "react-router";
import { markNavigation } from "../utils/viewTransition";

// A link that plays the page transition
export default function PageLink({ to, onClick, ...props }) {
  const { pathname } = useLocation();
  return (
    <Link
      {...props}
      to={to}
      viewTransition
      onClick={(e) => {
        markNavigation(pathname, to);
        onClick?.(e);
      }}
    />
  );
}
