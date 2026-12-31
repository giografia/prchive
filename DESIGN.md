# PRchive design

## Idea

Every exercise is a weight plate, coloured by your best working set. A training day is a bar loaded with its exercises. As you get stronger, your plates change colour.

## Colour

The interface is rubber, chalk and steel (neutral). Saturated colour belongs to the plates, so it always carries information.

| Plate  | Best set       |
| ------ | -------------- |
| White  | under 20 kg    |
| Green  | 20 kg and up   |
| Yellow | 40 kg and up   |
| Blue   | 70 kg and up   |
| Red    | 100 kg and up  |
| Iron   | bodyweight     |
| Dashed | not logged yet |

- Limits live in `src/data/plates.js`, colours in `src/components/Plate.css`. Give any element `data-tone="red"` to use them.
- Exceptions: green for a ticked set, yellow for "Rest over", red for errors, blue for keyboard focus.
- One inverted slab per page at most (today on Split, the countdown on Subscription).
- Neutral tokens for both themes are at the top of `src/index.css`.

## Type

Archivo Variable, self-hosted. One family; the width axis does the work: 125% for titles and numbers on plates, 112 to 118% for names, 100% for everything else. Sentence case everywhere.

## Motion

Everything moves the way plates and bars do: it slides along a line or it rolls. Nothing loops, what is already on screen never waits for an animation, and reduced motion switches the movement off.

| Moment                                                    | Built with                                      | Where                          |
| --------------------------------------------------------- | ----------------------------------------------- | ------------------------------ |
| Pages slide in menu order                                 | View Transitions                                | `utils/viewTransition.js`      |
| Days morph into the opened day and the editor             | View Transitions                                | `utils/viewTransition.js`      |
| New theme opens as a circle from the button               | View Transitions                                | `utils/viewTransition.js`      |
| Titles press out from narrow to wide                      | CSS                                             | `index.css`                    |
| Cards below the fold come in on scroll, plates roll       | GSAP                                            | `utils/useReveal.js`           |
| Parallax plates behind the page                           | GSAP                                            | `components/Backdrop.jsx`      |
| Record plate rolls in, rolls away on scroll, tilts        | GSAP + ScrollTrigger                            | `pages/Progress.jsx`           |
| Plates on a bar make room for the cursor                  | GSAP                                            | `utils/useBarCursor.js`        |
| Flecks light up around the cursor, floor trails on scroll | GSAP + CSS                                      | `components/AppLayout.jsx`     |
| Main buttons lean towards the cursor                      | React Bits Magnet                               | Split, Log                     |
| Ticked set: green sweep, drawn tick, chalk puff           | CSS, React Bits ClickSpark                      | `components/LogForm.jsx`       |
| Three white lights and "New record"                       | GSAP, React Bits SplitText                      | `components/SessionResult.jsx` |
| Pickers, switches, counting numbers                       | React Bits RubberSegment, SquishSwitch, CountUp | everywhere                     |

Cursor effects run only with a mouse or trackpad.

React Bits files are in `src/components/reactbits`, unedited, with their licence.

## Avoid

Small labels above headings, glow, gradient text, bouncy easing, text characters as icons (use `Icon.jsx`), and plate colours as decoration.
