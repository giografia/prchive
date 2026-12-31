# PRchive

A gym tracker for lifters who want to see whether they are actually getting stronger. Set up your weekly split once, log every session with sets, reps and weights, and track your progress per exercise on a chart. It also reminds you before your gym subscription runs out.

**Live demo:** https://prchive.netlify.app

## Features

- **Weekly split.** Seven bars, one per day, loaded with a plate for every exercise. Plate colour shows your best weight. Open a day to see its exercises, or switch to edit mode to rename days and add or remove exercises.
- **Log a session.** Pick the day, and the exercises are preloaded from your split. Each set has weight and reps, and a "Previous" column shows what you lifted last time.
- **Unilateral option.** If you are doing exercise separately with each hand, choose unilateral option when editing split, logging that exercise now gives you left and right options.
- **Records.** Tick off a set that beats your best and the exercise is marked as a new record. Finishing the session lists every record you set.
- **Progress charts.** Pick an exercise and see the top set of every session on a line chart, with your current set, the change since your first session and your personal record.
- **Subscription reminders.** Enter your renewal date, see the days left, and choose reminders for 7, 3 and 1 day before. A popup shows up when you open the app inside a reminder window.
- **kg / lb switch.** One setting for the whole app. Weights are always stored in kg, so switching units never changes your history.
- **Rest timer.** Choose how many minutes do you want to rest between sets and timer will start when you click checkmark after logging a set.
- **Dark and light themes**, remembered between visits.
- **Responsive layout** that works on desktop and on phones.

## Tech stack

- React 19 and Vite
- React Router
- Recharts
- GSAP and React Bits for motion (see `DESIGN.md`)
- Plain CSS with custom properties for the themes
- `localStorage` for saving data, with no backend
- Deployed on Netlify
