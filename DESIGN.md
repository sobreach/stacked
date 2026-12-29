# SoBreach design guide

## The idea

SoBreach is what shows above the waterline. Every letter is cut once, near its base, and the part below shifts sideways. The `B` and `h` rise like a fin.

Keep everything else calm: dark water, cool slate and one orange signal.

## Main rules

1. Use the wordmark as drawn. Never redraw, re-space or stretch it. Its only motion is the settle described under [Motion](#motion).
2. Orange marks the one thing to do or the place you are. Never use it for text.
3. Two typefaces: Inter and IBM Plex Mono.
4. Design light and dark together. Follow the device until someone chooses.

## Naming

- **SoBreach** is the brand. One word, capital S, capital B.
- Each project has its own plain name. This app is **Stacked**.
- Show both names only in the logo lockup. In page titles, put the project first: `Stacked · SoBreach`.

## Logo

| Use | File |
| --- | --- |
| Light backgrounds | [`wordmark-light.svg`](public/brand/wordmark-light.svg) |
| Dark backgrounds | [`wordmark-dark.svg`](public/brand/wordmark-dark.svg) |
| Takes the text colour | [`wordmark.svg`](public/brand/wordmark.svg) |
| Small spaces | [`icon.svg`](public/brand/icon.svg) |
| Browser tab | [`favicon.svg`](public/favicon.svg), [`favicon-32.png`](public/favicon-32.png) |
| Phone home screen | [`apple-touch-icon.png`](public/apple-touch-icon.png) |
| GitHub profile picture | [`github-avatar.png`](public/brand/github-avatar.png) |
| GitHub link preview | [`github-social-preview.png`](public/brand/github-social-preview.png) |

- **Size:** show the wordmark at 120px wide or more. Below that, use the `S`. At 131px the cut is exactly one pixel tall.
- **Clear space:** at least twice the width of the `h` stem on every side.
- **Lockup:** wordmark, thin vertical rule, project name in semibold Inter. Projects do not get their own logos.
- **Colour:** the light and dark files are pure black and white. On brand colours, use `wordmark.svg` in Ink on light or Belly on dark. The logo is never orange.

## Colour

**Ink** `#050F16`, **Belly** `#EDF3F5` and **Signal** `#F4511A` are the brand colours. The app's values live at the top of [`style.css`](src/style.css).

| Role | Token | Dark | Light |
| --- | --- | --- | --- |
| Page background | `--bg` | `#050F16` | `#D6DFE3` |
| Card and header | `--card` | `#0B1B25` | `#E9EFF1` |
| Inset panel | `--panel` | `#08151D` | `#E0E8EB` |
| Hover fill | `--hover` | `#132935` | `#D0DBE0` |
| Chips and tiles | `--tint` | `#12303D` | `#C5D5DB` |
| Border | `--border` | `#1C323F` | `#B4C3CA` |
| Heading text | `--text` | `#EDF3F5` | `#050F16` |
| Body text | `--body` | `#A6B9C2` | `#344851` |
| Muted text | `--muted` | `#8299A4` | `#465B65` |
| Link, selected, focus, diagram line | `--link` | `#7DB6C7` | `#0E4A5D` |
| Main action | `--accent` | `#F4511A` | `#F4511A` |
| Main action, hover | `--accent-hover` | `#FF6A33` | `#FF6A33` |
| Text on the main action | `--on-accent` | `#050F16` | `#050F16` |
| Error | `--error` | `#FF8A9B` | `#A3123A` |
| Success | `--success` | `#5FD3A8` | `#0A5F46` |

- Every text colour reaches 4.5:1 on every surface in its theme. Keep it that way.
- Orange has three jobs: the main action, the current page marker and the moving walkthrough marker.
- A solid selected item uses `--link` with `--bg` text.
- Say errors and success in words too, not only in colour.
- Command panels stay dark in both themes.
- No gradients on buttons. Keep shadows faint.

## Type

- **Inter** for headings and text. **IBM Plex Mono** for code, commands and small technical labels.
- **Sizes in pixels:** 11, 12, 13, 14, 16, 20, 24, 28. The page title scales from 34 to 48, and drops to 28 on phones.
- Nothing goes below 11px, except text drawn inside an illustration.

## Spacing and shape

- Main cards use an 18px radius, inset panels about 13px, buttons 10px and small controls 6 to 9px.
- Leave 18 to 22px between cards and 24 to 46px inside them.

## Waterline marker

The current page marker crosses the header rule. It is cut there and the lower part shifts left. The gap is 2px and the shift is 3px, the same ratio as the wordmark's 4 to 6. It never replaces a text label. When the page changes it slides to the new tab, as described under [Motion](#motion).

## Motion

Motion shows what changed and where it went. If it does neither, leave it out.

| Token | Value | Use |
| --- | --- | --- |
| `--quick` | 120ms | Hover, press, colour, and anything leaving |
| `--move` | 260ms | Anything arriving or changing place |
| `--settle` | 520ms | The parts below the waterline, which arrive last |
| `--ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | Fast start, soft stop, no bounce |

The tokens live at the top of [`style.css`](src/style.css). [`motion.tsx`](src/motion.tsx) reads them, so script and CSS keep the same pace.

- **A click changes only what it should.** Everything else keeps its place and size. Where words change, `Steady` in [`Common.tsx`](src/Common.tsx) keeps room for the longest version. Where a button has nothing to do yet, disable it or hide it in place instead of removing it.
- **Swap in place by fading.** Node details, steps and verdicts fade without sliding. Only pages slide.
- **Move only `transform` and `opacity`.** Small controls may also fade colour. Never animate size, position, shadow, blur or filter.
- **Below the waterline arrives last.** The lower half of the wordmark slides 6px into place on load and shifts 3px on hover. The lower half of the page marker trails the upper half. At rest both match the drawn artwork exactly.
- **Pages move the way the visitor moved.** Going forward, the new page slides in 12px from the right. Going back, from the left. The old page fades out faster than the new one arrives.
- **Items keep their identity.** When a list is filtered, the cards that stay glide to their new places.
- **Signals stay on the lines.** Slate signals run from T3 Connect to the Mac mini and on to the worktrees. During the walkthrough one orange signal follows only the current line. The ripple on the current stop repeats with it. These are the only loops, and the browser skips them while the map is off screen.
- **Nothing waits for motion.** Every control works at once, even while the theme fades, and outgoing content cannot be clicked, focused or read aloud.
- **Reduced motion means none.** Every change is instant, and the signals and ripple are hidden. No information depends on motion.

`pnpm verify` checks that nothing shifts on a click at five widths. It also checks the properties, the signal paths, the marker and reduced motion in Chrome.

## Voice

- Short, plain sentences. Say what something does.
- No shark jokes, teeth, bubbles or cartoons. The fin in the wordmark is enough.
