import { useReducer, useEffect, useMemo } from "react";
import { AppDataContext } from "./AppDataContext";
import { DAYS, loadSplit, saveSplit } from "../data/split.js";
import {
  loadSessions,
  saveSessions,
  loadUnit,
  saveUnit,
} from "../data/sessions.js";
import {
  groupExercises,
  keyLookup,
  loadExercises,
  saveExercises,
} from "../data/exercises.js";
import { loadSubscription, saveSubscription } from "../data/subscription.js";
import { BARS } from "../data/plates.js";
import { getRecords } from "../data/stats.js";
import { useRestTimer } from "../hooks/useRestTimer.js";
import {
  KEYS,
  load,
  loadString,
  remove,
  save,
  saveString,
} from "../storage.js";

const EMPTY_SPLIT = Object.fromEntries(
  DAYS.map((day) => [day, { name: "Rest", exerciseIds: [] }]),
);

function loadBar() {
  const bar = loadString(KEYS.bar, "standard");
  return BARS[bar] ? bar : "standard";
}

function init() {
  return {
    exercises: loadExercises(),
    split: loadSplit(),
    sessions: loadSessions(),
    unit: loadUnit(),
    subscription: loadSubscription(),
    bar: loadBar(),
    isExample: load(KEYS.example, false) === true,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case "exercise/added":
      return { ...state, exercises: [...state.exercises, action.exercise] };

    case "exercise/patched":
      return {
        ...state,
        exercises: state.exercises.map((ex) =>
          ex.id === action.exerciseId ? { ...ex, ...action.patch } : ex,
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

    case "session/added":
      return { ...state, sessions: [...state.sessions, action.session] };

    case "session/updated":
      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === action.session.id ? action.session : s,
        ),
      };

    case "session/removed":
      return {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== action.sessionId),
      };

    case "data/replaced":
      return { ...state, ...action.data };

    case "bar/set":
      return { ...state, bar: action.bar };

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
    saveExercises(state.exercises);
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
  useEffect(() => {
    saveString(KEYS.bar, state.bar);
  }, [state.bar]);
  useEffect(() => {
    if (state.isExample) save(KEYS.example, true);
    else remove(KEYS.example);
  }, [state.isExample]);

  const rest = useRestTimer();

  const groups = useMemo(
    () => groupExercises(state.exercises, state.split),
    [state.exercises, state.split],
  );
  const records = useMemo(
    () => getRecords(state.sessions, keyLookup(state.exercises)),
    [state.sessions, state.exercises],
  );

  function addExercise(name) {
    const exercise = { id: crypto.randomUUID(), name: name.trim() };
    dispatch({ type: "exercise/added", exercise });
    return exercise;
  }
  function addSession(session) {
    const saved = { id: crypto.randomUUID(), ...session };
    dispatch({ type: "session/added", session: saved });
    return saved;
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
    dispatch({
      type: "exercise/patched",
      exerciseId,
      patch: { name: trimmed },
    });
    return null;
  }

  const value = {
    exercises: state.exercises,
    split: state.split,
    sessions: state.sessions,
    unit: state.unit,
    setUnit: (unit) => dispatch({ type: "unit/set", unit }),
    addExercise,
    // kind is "bar", "stack" or "bodyweight", see kindOf in data/exercises
    setExerciseKind: (exerciseId, kind) =>
      dispatch({
        type: "exercise/patched",
        exerciseId,
        patch: {
          bodyweight: kind === "bodyweight",
          ...(kind !== "bodyweight" && { loaded: kind }),
          ...(kind !== "stack" && { unilateral: false }),
        },
      }),
    setExerciseUnilateral: (exerciseId, unilateral) =>
      dispatch({ type: "exercise/patched", exerciseId, patch: { unilateral } }),
    renameDay: (day, name) => dispatch({ type: "day/renamed", day, name }),
    addExerciseToDay: (day, exerciseId) =>
      dispatch({ type: "day/exerciseAdded", day, exerciseId }),
    removeExerciseFromDay: (day, exerciseId) =>
      dispatch({ type: "day/exerciseRemoved", day, exerciseId }),
    moveExerciseInDay: (day, exerciseId, direction) =>
      dispatch({ type: "day/exerciseMoved", day, exerciseId, direction }),
    renameExercise,
    addSession,
    updateSession: (session) => dispatch({ type: "session/updated", session }),
    removeSession: (sessionId) =>
      dispatch({ type: "session/removed", sessionId }),
    groups,
    records,
    rest,
    bar: state.bar,
    barWeight: BARS[state.bar][state.unit],
    setBar: (bar) => dispatch({ type: "bar/set", bar }),
    isExample: state.isExample,
    // swaps in any of exercises, split, sessions, unit, bar, subscription
    replaceData: (data, isExample = false) =>
      dispatch({ type: "data/replaced", data: { ...data, isExample } }),
    clearTraining() {
      remove(KEYS.draft);
      dispatch({
        type: "data/replaced",
        data: {
          exercises: [],
          split: EMPTY_SPLIT,
          sessions: [],
          isExample: false,
        },
      });
    },
    subscription: state.subscription,
    setRenewalDate: (date) => dispatch({ type: "subscription/dateSet", date }),
    toggleReminder: (days) =>
      dispatch({ type: "subscription/reminderToggled", days }),
  };

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}
