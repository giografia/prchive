import { useState } from "react";
import { unlockSound } from "../utils/chime";
import { clampRest, loadRestTimer, saveRestTimer } from "../data/restTimer";

export function useRestTimer() {
  const [state, setState] = useState(loadRestTimer);

  function commit(next) {
    setState(next);
    saveRestTimer(next);
  }

  return {
    seconds: state.seconds,
    endsAt: state.endsAt,
    startedAt: state.startedAt,
    sound: state.sound,

    start() {
      // browsers only allow sound that was unlocked by a tap
      if (state.sound) unlockSound();
      const now = Date.now();
      commit({
        ...state,
        startedAt: now,
        endsAt: now + state.seconds * 1000,
      });
    },
    skip() {
      commit({ ...state, endsAt: null, startedAt: null });
    },
    // change the countdown that is running right now
    shift(deltaSeconds) {
      if (state.endsAt === null) return;
      const earliest = Date.now() + 1000;
      commit({
        ...state,
        endsAt: Math.max(state.endsAt + deltaSeconds * 1000, earliest),
      });
    },
    setSound(sound) {
      commit({ ...state, sound });
    },
    // change the default rest time
    changeSeconds(deltaSeconds) {
      commit({ ...state, seconds: clampRest(state.seconds + deltaSeconds) });
    },
  };
}
