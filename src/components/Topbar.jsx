import Logo from "./Logo";
import PageLink from "./PageLink";
import ThemeToggle from "./ThemeToggle";
import UnitToggle from "./UnitToggle";
import UserMenu from "./UserMenu";
import "./Topbar.css";

export default function Topbar() {
  return (
    <div className="topbar">
      <PageLink to="/split" className="topbar__logo" aria-label="PRchive home">
        <Logo />
      </PageLink>
      <UnitToggle />
      <ThemeToggle />
      <UserMenu />
    </div>
  );
}
