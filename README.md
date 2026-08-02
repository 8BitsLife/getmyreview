# getmyreview

A personal film archive. Posters on a wall, free scroll, click one to read the review.

## Run it

```bash
node serve.js
```

Then open http://localhost:5173. No build step, no dependencies — plain HTML, CSS and JS.

## Put it online

There's no build step, so anything that serves a folder will serve this.

### Onto GitHub

```bash
git add .
git commit -m "getmyreview"
git remote add origin https://github.com/8BitsLife/getmyreview.git
git push -u origin main
```

Make the repo on GitHub first (empty — no README, no .gitignore, or the push will be rejected for having diverged).

`tmdb-key.txt` is in `.gitignore`, so the key stays on your machine. Check `git status` before the first push and make sure it isn't listed: anything committed to GitHub is recoverable forever, even after you delete it. If it ever does go up, revoke the key at [themoviedb.org](https://www.themoviedb.org/settings/api) rather than trying to scrub the history.

Your review screenshots in `images/new reviews/` are ignored too — they're what you typed the reviews from, not site content.

### Then onto the web

**Vercel** — import the repo at [vercel.com/new](https://vercel.com/new). Framework Preset **Other**, build command and output directory both empty. Every push to `main` redeploys. `vercel.json` and `.vercelignore` are already set up. Or skip GitHub entirely and run `npx vercel` from this folder.

**GitHub Pages** — Settings → Pages → Deploy from a branch → `main` / root. It works unchanged: every path in the page is relative, so it doesn't care that Pages serves from `/getmyreview/` rather than the domain root.

**What doesn't get uploaded.** `.vercelignore` keeps `tmdb-key.txt` off the server — at the root of a static deploy it would otherwise be readable at `/tmdb-key.txt` by anyone who guessed the name. It also drops `serve.js`, `get-posters.js`, this README, and `images/new reviews/` (your screenshots, which the site never loads). `.gitignore` keeps the key out of the repo too.

`vercel.json` sets a year's cache on `vendor/` (three.js never changes), an hour on posters with a week of stale-while-revalidate, and three ordinary security headers. Everything else keeps Vercel's default revalidate-every-time, so editing `movies.js` shows up on the next reload rather than in a week.

**Before you go public**, two things worth knowing: the poster artwork is TMDB's, which is why the footer carries their attribution line — leave it there. And filenames are case-sensitive on Vercel but not on Windows, so a poster saved as `Whiplash.jpg` works locally and 404s in production. All 35 currently match their slugs exactly; `node get-posters.js` always writes lowercase, so this only bites if you add artwork by hand.

## Add a poster

**Drop `images/<slug>.png` in and reload. That's the whole job.**

The slug is the title, lowercased, with punctuation stripped and spaces turned into hyphens:

| Film | File to drop in |
|---|---|
| Sam Bahadur | `images/sam-bahadur.png` |
| A Few Good Men | `images/a-few-good-men.png` |
| Mulholland Drive | `images/mulholland-drive.png` |
| Zero Dark Thirty | `images/zero-dark-thirty.png` |
| Incendies | `images/incendies.png` |
| Perfect Blue | `images/perfect-blue.png` |
| Saving Private Ryan | `images/saving-private-ryan.png` |
| 2001: A Space Odyssey | `images/2001-a-space-odyssey.png` |

No code to edit. If you forget the name, the placeholder on the card tells you exactly what the file should be called — it's printed right there on the card.

### Fetching artwork automatically

`get-posters.js` fills in anything missing from **TMDB**, whose API is free and whose terms allow poster use with attribution.

**Getting a key** — free, takes about two minutes:

1. Make an account at [themoviedb.org](https://www.themoviedb.org)
2. Go to **Settings → API** and request a key. Pick **Developer**, accept the terms, and fill in the short form — for a personal project, anything sensible works (app name `getmyreview`, URL `http://localhost:5173`, and a one-line description).
3. Copy the string labelled **API Key (v3 auth)**.

**Adding it** — save it in a file called `tmdb-key.txt` next to `get-posters.js`, with just the key in it and nothing else. Then:

```bash
node get-posters.js
```

That's it. If you'd rather not keep the key on disk, set `TMDB_KEY` in your environment instead and the script will find it there.

The script only downloads films with no artwork on disk, so running it twice is safe. Pass `--force` to re-download, or `--size=original` for larger files (default `w780`).

Don't share `tmdb-key.txt` — if you ever put this in a git repo, add it to `.gitignore`.

If you ever publish this, TMDB asks for a line of attribution: *"This product uses the TMDB API but is not endorsed or certified by TMDB."*

**`.png`, `.jpg`, `.jpeg` and `.webp` all work** — they're tried in that order, so any of them just works. Tall 2:3 artwork looks best. If you want a filename that isn't the slug, add a `poster: "images/whatever.jpg"` line to that film instead and it wins.

## Add a film

**Add an entry to `movies.js`.** Films appear in the order you write them, so put new ones at the top for newest-first.

```js
{
  title: "Heat",
  year: 1995,
  director: "Michael Mann",
  runtime: 170,                 // minutes
  score: 8.9,                   // 0–10, one decimal
  verdict: "One line, shown under the poster. Under ~90 characters.",
  pull: "The sentence you'd put on the poster.",
  review: `First paragraph.

Second paragraph — leave a blank line between each.`
},
```

That's the whole job. The film count, mean score, release span and footer figures all follow from the array.

Two things worth knowing:

- **The review is a backtick string**, not a quoted one, so you can write real paragraphs with blank lines between them and no escaping. If your review contains a backtick or `${`, escape it with a backslash.
- **There's no `poster` line** unless you want a non-standard filename — see above. Until the file exists, the card shows a placeholder naming it.

To edit or remove a film, edit or delete its object. If you remove one, its poster in `images/` is yours to delete.

### Scores on the imported reviews

The seven films reviewed in May 2025 all carried a **Perfection** badge rather than a number, so they're all sitting at **9.5** — a single stand-in value, not seven separate judgements. Adjust them to whatever you actually meant.

## The design

The interface is deliberately greyscale — near-black, one white, two greys, hairline rules. **The posters supply every bit of colour on the page.** The moment the UI starts competing with the artwork it stops looking like a gallery.

Behind everything sits an aurora: three heavily blurred blobs drifting on three separate clocks (23s, 31s, 38s) so the pattern never visibly repeats. Its colours aren't hardcoded — `app.js` samples a representative colour out of each poster on load, weighting saturated pixels and discarding crushed blacks, and feeds the top three into `--au-1/2/3`. The glow always belongs to the artwork on screen and re-tunes itself as you add films. It never reacts to scroll.

### Why the cards sit unevenly

The gallery is a fixed three-column grid, and each card gets a vertical drop from a **seven-step cycle** (`nth-child(7n+1)` through `7n+7`). Seven steps against three columns means a given column doesn't see the same drop again for 21 cards — long enough that it reads as genuinely uneven rather than as a repeating pattern, however many films pile up. The seven offsets are `0`, `23`, `46`, `77`, `92`, `123` and `154`px at desktop width, all scaling with the viewport.

If you want it calmer or wilder, those seven `margin-top` values in `styles.css` are the only knob. Below 640px the grid drops to one column and the stagger switches off — there's nothing to stagger against.

### The slate

The clapperboard standing beside the headline isn't a picture. A small three.js scene is drawn each frame into a render target one pixel per character cell, read back, and every pixel swapped for the glyph that carries its weight; a second pass in normal-space finds the creases and traces them with `| / — \`. Every glyph is pre-rendered into an atlas in 216 tones, so a frame costs one `drawImage` per cell.

- **Click it** and the sticks fall, slam, rebound off the bar, hold a beat and swing back up — settling at exactly the angle they started, about 1.4 seconds all in. `Enter` or `Space` does the same when the canvas has focus.
- **Drag** to turn it, **wheel** to zoom — at either end of the zoom the wheel goes back to scrolling the page, so it can't trap you.
- **`R`** rolls it the whole way round, board front to board back.

The **ASCII** switch in the top bar turns it off; the choice is remembered. It only appears above 1340px, where there's genuinely room beside the headline — narrower than that, the type takes the full width and `vendor/three.min.js` is never downloaded at all. It's also skipped in a hidden tab, once you scroll past it, and if the browser has no WebGL.

It opens at `START_THETA` / `START_PHI` — face on, turned so the hinge end is the one nearest you; negate `START_THETA` to swing round to the other flank — and the camera settles its framing before the first frame is painted, so there's no zooming-into-place on load. Leave it alone a couple of seconds and it starts turning from there, a full revolution in about 84 seconds; `AUTO_SPIN = false` stops it. The fit is re-solved every frame, so it holds the same size on screen the whole way round while the camera moves in and out behind it.

The knobs are constants at the top of `clapper.js`. `PALETTE` takes `bone` (the default, near-monochrome, closest to the rest of the site), `full` or `tungsten` if you want the colour bars to sing, or `phosphor` / `ice` for a forced two-tone ramp; `SATURATION` is the finer version of the same dial. `FILL` is how close the camera sits — higher is bigger, and the framing re-solves itself as you turn the board. `REST` is how far open the sticks sit.

### The curtain

`boot.js` holds a loading screen — the mark, clapping on a loop, over a meter — until the things you'd notice missing are actually there: both typefaces, every poster on the first screen, and the board in the header with a frame already painted on it. Then it lifts and the entrance animations play, which they otherwise would have done behind it.

Three floors under it, in case something never arrives: a 900ms minimum so a warm cache doesn't flicker, a 7s cap in `boot.js`, and a 9s failsafe inlined in `index.html` that fires even if `boot.js` never runs at all. The curtain itself is `hidden` in the markup and shown by script, so a page with no JavaScript shows the site rather than a stuck slate.

## How it's put together

| File | What's in it |
|---|---|
| `boot.js` | The loading screen, and what it waits for. |
| `movies.js` | The archive. The only file you edit to add films. |
| `app.js` | Builds cards, reveal, aurora, review dialog. |
| `clapper.js` | The ASCII clapperboard in the header, and its switch. |
| `styles.css` | All the design. Custom properties at the top. |
| `index.html` | The gallery shell and review dialog. The mark is inline SVG in the bar. |
| `favicon.svg` | The same mark, on a dark tile, for the browser tab. |
| `vendor/three.min.js` | three.js r128 (MIT). Loaded only when the art is on. |
| `serve.js` | Dependency-free static server for local viewing. |

**Growing without getting heavy.** Cards render eight at a time and the next batch pulls in as you approach the bottom, so a few hundred films cost nothing up front. The first batch loads eagerly at high priority — those are the ones you land on — and everything after is `loading="lazy"`.

**One scroll listener** handles the reveal, the bar's hairline and the batching — no `IntersectionObserver`, so it behaves identically in a backgrounded tab.

**The reveal is fail-safe.** The class that hides cards before they animate in is added *by script*. If the script fails, nothing is hidden — you get the full gallery, just without the fade.

**Header and footer figures are derived**, never typed — film count, mean score, release span, total runtime, copyright year. They can't drift out of sync with the archive.

## Notes

- Respects `prefers-reduced-motion`: no reveal, no aurora drift, no smooth scrolling.
- Keyboard: every card is a button, `Esc` closes a review, focus is trapped while one is open and returns to the card you came from.
- Fonts load from Google Fonts. Offline it falls back to the system sans and Georgia and still holds together.
- The poster images are personal-use artwork for your own archive — worth a thought before making the site public.
