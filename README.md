# PRchive

A gym tracker for lifters who want to see whether they are actually getting stronger. Every weight is drawn as the bar you loaded: 110 kg is a red and a blue plate on each side, to scale and in the real plate colours.

**Live demo:** https://prchive.netlify.app (press "Load example data" to see it with fourteen weeks of training)

![Week page with a loaded barbell](docs/week.png)

## Features

- **Your week.** Today's session on top, with your main lift loaded the way you last did it. Start from a ready-made split or build your own.
- **Log a session.** Exercises come from your split and last time's numbers are already there: tick a set to log the same again. For barbell lifts you can tap plates onto the bar instead of typing.
- **Records.** Your best set of every lift. Beat one and the three white lights come on right in the log.
- **Progress per lift.** Each column in the chart is the stack of plates you lifted that day. Also shows your best weight at every rep count and an estimated one-rep max (Epley, sets of 12 or fewer).
- **Archive.** Every session, set by set, with a calendar of the year. Edit or delete a session, with undo.
- **Barbell, dumbbell or machine, bodyweight.** Plus separate left and right logging for unilateral lifts, and warmup sets that don't count toward records.
- **Rest timer** that follows you across pages, with a sound and vibration at the end.
- **Works offline** and installs to the home screen.
- **Backup and restore** as a file. There is no account: data stays in your browser.
- **kg and lb**, light and dark, and a reminder before your gym membership runs out.

![Progress page for the deadlift](docs/progress.png)

## Tech stack

- React 19, React Router and Vite
- Plain CSS with custom properties for the themes, no chart or UI library
- Archivo variable font, self-hosted
- `localStorage` for data and a small hand-written service worker, no backend
- Deployed on Netlify

## Development

```bash
npm install
npm run dev
npm test
npm run lint
```

Weights are always stored in kg and only converted for display. In the interface, red, blue, yellow and green are reserved for plates.
