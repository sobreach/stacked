# SoBreach design guide

## The idea

SoBreach is what shows above the waterline. Every letter is cut once, near its base, and the part below shifts sideways. The `B` and `h` rise like a fin.

The commercial site helps business owners decide whether to work with Josh. Stacked shows builders how he works. They share the cut wordmark, a direct voice and the same standards for legibility, keyboard access and working examples. Each has its own palette.

## Naming

- **SoBreach** is the brand. One word, capital S, capital B.
- The commercial site uses **SoBreach** on its own.
- The interactive guide is **Stacked**. Pair the names in the logo lockup and put the project first in page titles, as in `Stacked · SoBreach`.

## Logo

Use the wordmark as drawn. Never redraw, re-space or stretch it. Its only motion is the Stacked settle described under [Motion](#motion).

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
- **Colour:** use deep ink on the commercial site's ivory paper. In Stacked, use Ink on light or Belly on dark. Keep accent colours out of the logo.

## Commercial site

Keep the warm studio look on the homepage and privacy page. Use warm ivory `#F8F5EC`, deep ink `#191914` and vermilion `#FF5426`. The [commercial palette](commercial/style.css) gives Quote Press its distinctive casing. Use Inter for reading and IBM Plex Mono for the printed figures and machine labels.

Keep “Build one tool with me. Build the next without me.” alongside the working Quote Press. Reserve the italic serif for that headline. The handwritten “Try the keys!” tells people the estimator works. Let that be the only flourish.

Preserve the section order and short scroll on phones. Connect the three steps with a vermilion line. Show the follow-up list, crew board and purchase approvals as sample files in a matching desktop organiser. Use Josh’s warm colour portrait upright with an 8px radius and a fine border. Close on deep ink with an ivory heading and a vermilion booking button.

Let the receipt feed out of Quote Press and the three lights come on in order as the reader reaches them. The file switches only when a reader chooses a divider. Keep controls in place and movement brief. Pause off screen and show the finished state immediately with reduced motion.

### Offer and voice

Write in Josh’s first person for an owner or operator who can approve the purchase at a business with 5–50 people. Start with a job they recognise. Explain what an error would cost before introducing how AI writes and reviews changes. For example, on a $600 job, a 25% gross margin calls for an $800 quote. Adding 25% to cost gives $750 and cuts profit by $50.

In Quote Press, use the visitor’s numbers to show what a pricing mistake would cost in lost profit. Keep the explanation short enough to read beside the keys. Cover job intake, scheduling and approvals as well as quoting. Keep Quote Press upright with no cord on screens up to 768px.

Keep the [Founding Client offer](GLOSSARY.md) intact. The first tool takes 2–4 weeks. The $4,500 flat rate covers the working tool, the AI build system, automated checks, approval before changes go live and hands-on training. The client owns the code and system. Half is due at the start and half when both the tool and system are delivered. The founding rate covers the first three clients while Josh builds public case studies. The rate then rises to $7,500+. Clients pay their AI and hosting providers directly, typically $50–$150 a month, with no retainer to Josh. The 20-minute fit call is free.

## Stacked design

Use cool light over dark water, silver edges on slate metal and warm amber where attention belongs. Let readers see the shape of a ripple without losing a line of text.

The [Round 5 gallery](.scratch/stacked-waterline/README.md) shows how Stacked applies this identity. The [implementation spec](.scratch/stacked-waterline/spec.md) defines the interaction and visual checks.

Use amber to mark the primary action, the current location or the path of work. Keep body copy neutral. Design both themes together. Start in dark mode and honour a saved choice from the first paint.

### Colour

Stacked uses **Ink** `#050F16`, **Belly** `#EDF3F5` and warm amber **Signal** `#FFAC5D`. Use Signal sparingly. A thin amber line beside a page heading can carry the light across the page. Keep it away from the words.

The [Stacked palette](src/style.css) defines the base surfaces before light and texture. The diagram and command panels use the dark palette in both themes.

| Role | Dark | Light |
| --- | --- | --- |
| Page base | `#080C10` | `#E0E6E9` |
| Reading surface | `#10161C` | `#F3F6F7` |
| Inset surface | `#0B1015` | `#E6EBEE` |
| Heading | `#F4F4F1` | `#101921` |
| Body | `#C6D2DC` | `#364A59` |
| Muted text | `#A0B4C1` | `#485E6F` |
| Link and focus | `#CEDEEA` | `#2B4559` |
| Active icon and progress | `#FFAC5D` | `#98450A` |
| Primary action edge | `#F6A255` | `#AD621F` |
| Primary action text | `#FFDEB2` | `#552708` |
| Error | `#FF8A9B` | `#A3123A` |
| Success | `#5FD3A8` | `#0A5F46` |

Keep text contrast at 4.5:1 or higher and focus rings at 3:1 or higher against the actual surface. Check the brightest reflection as well as the darkest shadow. Label success and errors in words. Amber indicates selection or action and says nothing about health or completion.

### Light and materials

- Carry one field of cool light through the header, background and panels. Draw original artwork. Keep film frames and photographic backdrops out of the interface.
- Give ripples a clear edge at the displayed size and pixel density. Reduce their contrast and opacity as they recede. Avoid blur, visible pixel blocks and heavy grain.
- Give reading panels enough opacity to quiet the water beneath them. Keep command panels dark in both themes. Reserve brighter highlights for exposed edges.
- Give the primary action a fine amber edge and a soft light inside it. Use a muted warm surface in dark mode and a pale interior in light mode. Keep secondary controls cool. Focus must remain visible independently of the glow.
- Use simple line icons for navigation and tools. Keep labels visible. Omit hardware logos, including the Apple mark. Use accurate product names in text.

### Type

- Use Inter for headings, prose and compact phone navigation. Use IBM Plex Mono for code, commands, small technical labels and tracked uppercase desktop navigation.
- In Stacked, use a medium-weight title up to 48px on desktop and about 29px on phones. Use 14–16px for reading and 11–13px for technical labels. Keep interface text at least 11px.
- Keep commands and long paths readable when they wrap.

### Spacing and shape

- Use about 10px corners on panels and 6px on controls. Leave 18 to 22px between desktop panels and 24 to 46px inside them. Tighten spacing on phones while keeping controls reachable.
- Use fine metal edges, restrained shadows and slightly recessed command fields. Preserve the existing alignment when controls change state.

### Stacked architecture

Label the map **Laptop**, **Phone**, **T3 Connect**, **Desktop**, **Build**, **Debug** and **Review**. Use **Details** for the panel that describes the selected item. Name the iPhone and Mac mini in the descriptions and Setup guide. Keep both hardware names searchable.

In dark mode let the map open into the water across the page. In light mode contain the same dark map within the pale interface. Stack the inspector below the map on phones.

Draw the angled laptop, iPhone and Mac mini in dark metal with cool highlights. Set Build, Debug and Review in circular metal housings with distinct symbols and text labels. Keep the connection and isolation patterns readable over the water.

Start with Desktop selected. Let one bright amber reflection follow the selected node, including selection through search and the walkthrough. Return the previous node to cool metal. Keep the reflection, label, route and inspector together through zoom, pan and resize. A static selection remains visible with reduced motion.

### Waterline marker

The current page marker crosses the header rule. It is cut there and the lower part shifts left. The gap is 2px and the shift is 3px, the same ratio as the wordmark's 4 to 6. It never replaces a text label. When the page changes it slides to the new tab, as described under [Motion](#motion).

### Motion

Motion shows what changed and where it went. If it does neither, leave it out.

| Token | Value | Use |
| --- | --- | --- |
| `--quick` | 120ms | Hover, press, colour, and anything leaving |
| `--move` | 260ms | Anything arriving or changing place |
| `--settle` | 520ms | The parts below the waterline, which arrive last |
| `--ease` | `cubic-bezier(0.16, 1, 0.3, 1)` | Fast start, soft stop, no bounce |

The tokens live at the top of [`style.css`](src/style.css). [`motion.tsx`](src/motion.tsx) reads them, so script and CSS keep the same pace.

- **A click changes only what it should.** Everything else keeps its place and size. Where words change, `Steady` in [`Common.tsx`](src/Common.tsx) keeps room for the longest version. Where a button has nothing to do yet, disable it or hide it in place instead of removing it.
- **Swap in place by fading.** The Details panel, steps and verdicts fade without sliding. Only pages slide.
- **Move only `transform` and `opacity`.** Small controls may also fade colour. Never animate size, position, shadow, blur or filter.
- **Below the waterline arrives last.** The lower half of the wordmark slides 6px into place on load and shifts 3px on hover. The lower half of the page marker trails the upper half. At rest both match the drawn artwork exactly.
- **Pages move the way the visitor moved.** Going forward, the new page slides in 12px from the right. Going back, from the left. The old page fades out faster than the new one arrives.
- **Items keep their identity.** When a list is filtered, the cards that stay glide to their new places.
- **Signals stay on the lines.** Slate signals run from T3 Connect to the Mac mini and on to the worktrees. During the walkthrough one amber signal follows only the current line. The ripple on the current stop repeats with it. These are the only loops, and the browser skips them while the map is off screen.
- **Nothing waits for motion.** Every control works at once, even while the theme fades, and outgoing content cannot be clicked, focused or read aloud.
- **Reduced motion means none.** Every change is instant, and the signals and ripple are hidden. No information depends on motion.

`pnpm verify` checks that nothing shifts on a click at six widths. It also checks the properties, the signal paths, the marker and reduced motion in Chrome.

## Voice

SoBreach sounds like someone showing you how they built something. Keep it relaxed, direct and specific. Say what you tried, why you chose it and where it falls short.

- Lead with the useful bit. Cut the invitation to explore, the sales pitch and anything the heading already says.
- Name who does the work. “My Mac mini runs the agents” tells you more than “The Mac mini does the heavy lifting.”
- Keep technical names people need to recognise or look up. Explain them through an example. “Each task gets its own folder, called a Git worktree. I can fix a bug there without touching the feature I’m building.”
- Use contractions and let sentence lengths vary. Skip forced slogans, dramatic pauses and strings of em dashes. A dry aside is fine when it earns its place. No shark jokes, teeth, bubbles or cartoons. The fin in the wordmark is enough.
- Keep labels short. Use nouns for places and roles, verbs for actions. Put the explanation in the body.

### Stacked

Write for someone curious about coding with AI, even if they’ve never used Git. Give developers enough detail to reproduce the setup.

- **Architecture and Workflow** use “I” for personal choices. “I use a model from another provider to review the code.” Keep the walkthrough to one idea per step.
- **Skills** explain what each command does. Keep command names, flags and settings exact.
- **Setup guide** speaks directly to the reader. “Pair your iPhone with the Mac mini.”
- **Simulations** say what happened, why and what the reader can try next. Make the limits clear. “Two paths can give you the same port. This tool can’t tell if it’s free.”
