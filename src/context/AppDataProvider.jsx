import { useReducer, useEffect } from "react";
import { AppDataContext } from "./AppDataContext";
import { loadSplit, saveSplit } from "../data/split.js";
import {
  loadSessions,
  saveSessions,
  loadUnit,
  saveUnit,
} from "../data/sessions.js";
import { loadExercises, saveExecises } from "../data/exercises.js";
import { loadSubscription, saveSubscription } from "../data/subscription.js";

function init() {
  return {
    exercises: loadExercises(),
    split: loadSplit(),
    sessions: loadSessions(),
    unit: loadUnit(),
    subscription: loadSubscription(),
  };
}
function reducer(state, action) {
  switch (action.type) {
    case "exercise/added":
      return { ...state, exercises: [...state.exercises, action.exercise] };

    case "exercise/unilateralSet":
      return {
        ...state,
        exercises: state.exercises.map((ex) =>
          ex.id === action.exerciseId
            ? {
                ...ex,
                unilateral: action.unilateral,
                ...(action.unilateral && { bodyweight: false }),
              }
            : ex,
        ),
      };

    case "exercise/bodyweightSet":
      return {
        ...state,
        exercises: state.exercises.map((ex) =>
          ex.id === action.exerciseId
            ? {
                ...ex,
                bodyweight: action.bodyweight,
                ...(action.bodyweight && { unilateral: false }),
              }
            : ex,
        ),
      };

    case "day/renamed":
      return {
        ...state,
        split: {
          ...state.split,
          [action.day]: { ...state.split[action.day], name: action.name },
        },
      };

    case "day/exerciseAdded": {
      const current = state.split[action.day];
      if (current.exerciseIds.includes(action.exerciseId)) return state;
      return {
        ...state,
        split: {
          ...state.split,
          [action.day]: {
            ...current,
            exerciseIds: [...current.exerciseIds, action.exerciseId],
          },
        },
      };
    }

    case "day/exerciseRemoved": {
      const current = state.split[action.day];
      return {
        ...state,
        split: {
          ...state.split,
          [action.day]: {
            ...current,
            exerciseIds: current.exerciseIds.filter(
              (id) => id !== action.exerciseId,
            ),
          },
        },
      };
    }

    case "day/exerciseMoved": {
      const current = state.split[action.day];
      const from = current.exerciseIds.indexOf(action.exerciseId);
      const to = from + action.direction;
      if (from === -1 || to < 0 || to >= current.exerciseIds.length)
        return state;
      const ids = [...current.exerciseIds];
      [ids[from], ids[to]] = [ids[to], ids[from]];
      return {
        ...state,
        split: {
          ...state.split,
          [action.day]: { ...current, exerciseIds: ids },
        },
      };
    }

    case "exercise/renamed":
      return {
        ...state,
        exercises: state.exercises.map((ex) =>
          ex.id === action.exerciseId ? { ...ex, name: action.name } : ex,
        ),
      };

    case "session/added":
      return { ...state, sessions: [...state.sessions, action.session] };

    case "unit/set":
      return { ...state, unit: action.unit };

    case "subscription/dateSet":
      return {
        ...state,
        subscription: { ...state.subscription, renewalDate: action.date },
      };

    case "subscription/reminderToggled": {
      const current = state.subscription.remindDaysBefore;
      const next = current.includes(action.days)
        ? current.filter((d) => d !== action.days)
        : [...current, action.days];
      return {
        ...state,
        subscription: {
          ...state.subscription,
          remindDaysBefore: next.sort((a, b) => b - a),
        },
      };
    }

    default:
      return state;
  }
}

export default function AppDataProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, init);

  useEffect(() => {
    saveExecises(state.exercises);
  }, [state.exercises]);
  useEffect(() => {
    saveSplit(state.split);
  }, [state.split]);
  useEffect(() => {
    saveSessions(state.sessions);
  }, [state.sessions]);
  useEffect(() => {
    saveUnit(state.unit);
  }, [state.unit]);
  useEffect(() => {
    saveSubscription(state.subscription);
  }, [state.subscription]);

  function addExercise(name) {
    const exercise = { id: crypto.randomUUID(), name: name.trim() };
    dispatch({ type: "exercise/added", exercise });
    return exercise;
  }
  function addSession(session) {
    dispatch({
      type: "session/added",
      session: { id: crypto.randomUUID(), ...session },
    });
  }
  function renameExercise(exerciseId, name) {
    const trimmed = name.trim();
    if (!trimmed) return "Name can't be empty.";
    const clash = state.exercises.some(
      (ex) =>
        ex.id !== exerciseId &&
        ex.name?.toLowerCase() === trimmed.toLowerCase(),
    );
    if (clash) return "You already have an exercise with that name.";
    dispatch({ type: "exercise/renamed", exerciseId, name: trimmed });
    return null;
  }

  const value = {
    exercises: state.exercises,
    split: state.split,
    sessions: state.sessions,
    unit: state.unit,
    setUnit: (unit) => dispatch({ type: "unit/set", unit }),
    addExercise,
    setExerciseUnilateral: (exerciseId, unilateral) =>
      dispatch({ type: "exercise/unilateralSet", exerciseId, unilateral }),
    setExerciseBodyweight: (exerciseId, bodyweight) =>
      dispatch({ type: "exercise/bodyweightSet", exerciseId, bodyweight }),
    renameDay: (day, name) => dispatch({ type: "day/renamed", day, name }),
    addExerciseToDay: (day, exerciseId) =>
      dispatch({ type: "day/exerciseAdded", day, exerciseId }),
    removeExerciseFromDay: (day, exerciseId) =>
      dispatch({ type: "day/exerciseRemoved", day, exerciseId }),
    moveExerciseInDay: (day, exerciseId, direction) =>
      dispatch({ type: "day/exerciseMoved", day, exerciseId, direction }),
    renameExercise,
    addSession,
    subscription: state.subscription,
    setRenewalDate: (date) => dispatch({ type: "subscription/dateSet", date }),
    toggleReminder: (days) =>
      dispatch({ type: "subscription/reminderToggled", days }),
  };

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}
