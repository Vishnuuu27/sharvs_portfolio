# Sharvesh Vishnu K — Portfolio (Astro + GitHub Pages)

Full architecture, diagrams and maintenance guide: see [docs/README.md](docs/README.md).

Run locally: `npm install`, then `npm run dev`. Build: `npm run build`.

## Updating
- **Journal post:** add `src/content/journal/YYYY-MM-DD-title.md` with `title`, `date`, `summary` front matter (set `draft: true` to hide). Commit and push.
- **Project:** add `src/content/projects/name.md` (fields: title, summary, role, dates, outcome, stack, order).
- **Résumé facts, skills, links, contact form endpoint:** edit `src/data/profile.json`.
- **Résumé PDF:** replace `public/Sharvesh-Vishnu-K-Resume.pdf`.
- **Photo:** replace `src/assets/sharvesh.jpg`.
- Search for `TODO(ask Sharvesh)` to find remaining placeholders.

## Deploy
Push to `main`; in the GitHub repo enable Settings → Pages → Source: GitHub Actions. Live at https://vishnuuu27.github.io/sharvs_portfolio/ (`site` and `base` are set in `astro.config.mjs`).

## Contact form (Formspree)
Create a form at formspree.io, copy its URL (looks like `https://formspree.io/f/xxxxxxx`) into `formEndpoint` in `src/data/profile.json`. Until then the form opens the visitor's email app.

## Edit in the browser (Pages CMS)
Go to https://app.pagescms.org, sign in with GitHub, authorise it for the `sharvs_portfolio` repo, and use "Journal posts" or "Projects". Saving commits to GitHub and the site rebuilds itself.

## Photos and videos in posts
- Upload photos in Pages CMS (they go to `public/uploads`) and insert them in the post. Keep photos under ~1 MB (resize first).
- Videos: paste a YouTube/Vimeo `<iframe>` embed (best for speed and repo size), or upload a short `.mp4` (keep under ~25 MB).
- See `src/content/journal/_example-media.txt` for the exact syntax.
