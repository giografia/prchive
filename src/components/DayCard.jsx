import { DAY_LABELS } from "../data/split";
import Barbell from "./Barbell";
import Icon from "./Icon";
import PageLink from "./PageLink";
import Magnet from "./reactbits/Magnet";

export default function DayCard({ day, name, items, isToday, isOpen }) {
  const classes = ["day"];
  if (isToday) classes.push("day--today");
  if (isOpen) classes.push("day--open");
  const rest = items.length === 0;
  if (rest) classes.push("day--rest");

  return (
    <li className={classes.join(" ")} style={{ "--day": `day-${day}` }}>
      <PageLink
        to={isOpen ? "/split" : `/split/${day}`}
        preventScrollReset
        className="day__link"
        aria-expanded={isOpen}
      >
        <span className="day__weekday">
          {isToday ? "Today" : DAY_LABELS[day].slice(0, 3)}
          <span className="visually-hidden">, {DAY_LABELS[day]}</span>
        </span>
        <span className="day__text">
          <span className="day__name">{name}</span>
          <span className="day__count">
            {rest
              ? "No exercises"
              : `${items.length} ${items.length === 1 ? "exercise" : "exercises"}`}
          </span>
        </span>
        <Barbell items={items} />
        <Icon name="right" />
      </PageLink>
      {isToday && !rest && (
        <div className="day__start">
          <p>{items.map((item) => item.name).join(", ")}</p>
          <Magnet wrapperClassName="magnet" padding={50} magnetStrength={5}>
            <PageLink to={`/log?day=${day}`} className="btn btn--slab">
              Log session
            </PageLink>
          </Magnet>
        </div>
      )}
    </li>
  );
}
