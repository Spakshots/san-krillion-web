# San Krillion

An unofficial seven-stop SDSU trivia game. Your trolley starts at Hepner Hall. Rarer answers take it farther.

## Repository map

| Path | What's there |
| --- | --- |
| `index.html` | Homepage and GitHub Pages entry point |
| `pages/game/` | Additional game screens |
| `pages/shared/` | Share-link pages and previews |
| `pages/site/` | Search metadata |
| `css/` | Game styling, responsive layout, and animations |
| `js/core/` | Game flow, answer matching, scene rendering, sound, and hosting configuration |
| `js/data/` | Trivia banks, accepted answers, sources, and daily rotation |
| `js/ui/` | Icons and the scorecard answer explorer |
| `assets/art/`, `assets/audio/`, `assets/fonts/` | Artwork, audio references, fonts, and credits |

GitHub Pages builds from `main` at the root. Files under `pages/` declare their existing public URLs in front matter. To preview the complete site, build with GitHub Pages Jekyll and serve the output. For a homepage-only preview, run `python3 -m http.server 8000` from the repository root.

The game runs in the browser. The shared scoreboard uses a separate endpoint configured in `js/core/host-config.js`; nickname and score are posted, and guesses are not sent to the leaderboard.

### Dec. 15, 2026 – Jan. 13, 2027

The 30 San Diego-date daily rounds have seven pinned prompts each. The same
question sets are also practice rounds 72–101; practice shuffles order, not
membership or points. The daily and practice boards are separately keyed.
Previous rounds keep their original question sets and scoring.

The complete answer-bank export can be regenerated with:

```sh
node tools/validate-sprint.cjs "San Krillion Winter Answer Bank.json"
```

The export records answer aliases, point values, and primary source URLs. Rarity
is editorial. “Too Clever” flags plausible common traps, not measured frequency.
These are bounded catalog, roster, directory and open-data snapshots; they do
not claim to cover unrecorded slang, private rosters, or every outside database.
