import { Navigate, useParams } from "react-router";
import { useAppData } from "../context/useAppData.js";
import { describeExercises, formatSet, plateLabel } from "../data/plates";
import { DAYS, DAY_LABELS } from "../data/split";
import Icon from "./Icon";
import PageLink from "./PageLink";
import Magnet from "./reactbits/Magnet";
import Plate from "./Plate";

export default function DayDetails() {
  const { day } = useParams();
  const data = useAppData();

  if (!DAYS.includes(day)) return <Navigate to="/split" replace />;

  const { name, exerciseIds } = data.split[day];
  const items = describeExercises(exerciseIds, data);

  return (
    <div className="day-details">
      <div className="day-details__head">
        <div>
          <h2 className="day-details__name">{name}</h2>
          <p className="day-details__day">{DAY_LABELS[day]}</p>
        </div>
        <PageLink
          to="/split"
          preventScrollReset
          className="icon-btn"
          aria-label="Close details"
        >
          <Icon name="close" />
        </PageLink>
      </div>

      {items.length === 0 ? (
        <p className="empty-note">
          No exercises here. Choose Edit split to add some, or keep it as a rest
          day.
        </p>
      ) : (
        <>
          <ol className="day-details__list">
            {items.map(({ id, name, best, bodyweight, tone }) => {
              const content = (
                <>
                  <Plate
                    tone={tone}
                    label={plateLabel(best, bodyweight, data.unit)}
                    size={52}
                  />
                  <span className="day-details__text">
                    <span className="day-details__exercise">{name}</span>
                    <span className="day-details__best">
                      {best
                        ? `Best: ${formatSet(best, bodyweight, data.unit)}`
                        : "Not logged yet"}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={id}>
                  {best ? (
                    <PageLink
                      to={`/progress/${id}`}
                      className="day-details__item"
                    >
                      {content}
                      <Icon name="right" />
                    </PageLink>
                  ) : (
                    <div className="day-details__item">{content}</div>
                  )}
                </li>
              );
            })}
          </ol>
          <Magnet wrapperClassName="magnet" padding={50} magnetStrength={5}>
            <PageLink to={`/log?day=${day}`} className="btn">
              Log session
            </PageLink>
          </Magnet>
        </>
      )}
    </div>
  );
}
