# Job Navigator — Android · React Native · React JS

A single page that fetches **live** Android, React Native or React JS jobs (pick one at the top) from free public job APIs every time it opens, and scores each one against your profile. There's no database, no server, no login, and no API keys. It runs on **GitHub Pages**.

## Files

| File | What it is |
|---|---|
| `index.html` | The page |
| `style.css` | Styling (light and dark follow your device setting) |
| `app.js` | Fetches the jobs, removes duplicates, filters, sorts and displays them |
| `sources.js` | The four free job APIs: Remotive, Arbeitnow, Jobicy, Himalayas |
| `core.js` | Skill detection and the match-score formula |
| `config.js` | **Your profile**: years, target roles per category, locations, skills and levels. Edit this file. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

## Deploy on GitHub Pages

1. On github.com, click **+ → New repository**. Name it, e.g., `job-navigator`. Choose **Public**, then **Create repository**.
2. Click **uploading an existing file**, drag in **all the files inside this folder**, then **Commit changes**. (`.nojekyll` is hidden. If it won't upload, create an empty file with that name.)
3. Go to **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
4. After 1–2 minutes your link appears there: `https://<your-username>.github.io/job-navigator/`

## Update your profile

Open `config.js` on GitHub, click the ✏️ pencil icon, change the skill levels (`beginner`, `intermediate`, `advanced`, `expert`), years, roles or locations, then click **Commit changes**. The live site updates within about a minute.

## How it works

- **Every page load**, and every **↻ Refresh** click, calls the four APIs directly from your browser with caching off. The chips show each source's result; hover over a red one to see why it failed.
- **Categories:** choose **Android**, **React Native** or **React JS** at the top. Each one shows only that kind of job and scores it against the target roles for that category in `config.js`. The link remembers your choice (e.g. `…/#react-js`).
- Jobs posted on more than one board appear once.
- **Match score** = 45% skills (weighted by your level) + 20% experience + 20% role + 10% location + 5% seniority. Click **Why this match** on any job to see the reasons.
- **Apply** opens the original posting on the job board.

## Limits

- These free APIs mostly list **remote and international** jobs. India-only office roles from Naukri, LinkedIn and similar sites aren't available, because those sites have no free public API.
- Remotive shows listings with a 24-hour delay. Jobicy and Himalayas ask you not to call them too often, so avoid pressing Refresh repeatedly.
- A source can block browser requests or change its format at any time. If one stays red, the rest of the page keeps working.

## Run it on your computer (optional)

Because of the browser's module rules, you can't open `index.html` by double-clicking it. Start a tiny local server instead:

```bash
python -m http.server 8000      # then open http://localhost:8000
```
