# Code guide: how your portfolio works

Written for: Sharvesh, who wants to understand and maintain the site.
Live site: https://vishnuuu27.github.io/sharvs_portfolio/

---

## 1. System design (the big picture)

```
 YOU (write content)                       GITHUB                          VISITORS
 ┌────────────────────┐   git push /    ┌──────────────────────┐        ┌──────────────┐
 │ VS Code  or         │  Pages CMS save │ Repo: sharvs_portfolio│        │ Browser       │
 │ app.pagescms.org    │ ───────────────▶│  (source files)       │        │ (phone/PC)    │
 └────────────────────┘                  └──────────┬───────────┘        └──────▲───────┘
                                                    │ push triggers                │ HTTPS
                                                    ▼                              │
                                         ┌──────────────────────┐        ┌────────┴───────┐
                                         │ GitHub Actions        │ build  │ GitHub Pages    │
                                         │ npm ci → astro build  │──────▶ │ serves static   │
                                         └──────────────────────┘ /dist   │ HTML/CSS/images │
                                                                          └────────┬───────┘
                                                                                   │ contact form POST
                                                                                   ▼
                                                                          ┌────────────────┐
                                                                          │ Formspree       │──▶ your Gmail
                                                                          └────────────────┘
```

Key ideas:
- **Static site.** Astro turns your files into plain HTML/CSS once, at build time. There is no server, database or login on the live site, which is why it is fast and has a small attack surface.
- **Content is separate from design.** Text lives in `profile.json` and Markdown files. Layout lives in `.astro` files. Colours and spacing live in `global.css`.
- **Automatic deploy.** Every push to `main` runs `.github/workflows/deploy.yml`, which rebuilds and republishes in about a minute.
- **Only one outside service:** Formspree receives contact-form messages.

## 2. Folder outline

```
Sharvs_Portfolio/
├─ astro.config.mjs        Site address, base path, sitemap plug-in
├─ package.json            Project name, scripts, dependencies
├─ .pages.yml              Settings for the Pages CMS browser editor
├─ .gitignore              Files git must not upload (node_modules, dist, resume-source)
├─ .github/workflows/deploy.yml   Auto build + publish
├─ public/                 Files served as-is
│   ├─ favicon.svg / .ico  Browser-tab icon
│   ├─ Sharvesh-Vishnu-K-Resume.pdf
│   └─ uploads/            Photos/videos added through the editor
├─ src/
│   ├─ assets/sharvesh.jpg Your photo (Astro optimises it)
│   ├─ data/profile.json   All profile facts: contact, experience, skills, services
│   ├─ content.config.ts   Rules for journal/project files
│   ├─ content/projects/*.md   One file per project
│   ├─ content/journal/*.md    One file per journal post
│   ├─ layouts/Base.astro  Page frame: <head>, menu, footer, menu script
│   ├─ components/         Sprout.astro (leaf doodle), Todo.astro (yellow placeholder box)
│   ├─ pages/              Each file = one URL
│   │   ├─ index.astro            Home page (all sections)
│   │   ├─ 404.astro              "Page not found"
│   │   ├─ projects/[id].astro    Template for every project page
│   │   ├─ journal/index.astro    Journal list
│   │   └─ journal/[id].astro     Template for every journal post
│   ├─ styles/global.css   The whole design
│   └─ utils/url.ts        Adds /sharvs_portfolio to links
└─ docs/CODE_GUIDE.md      This file
```

## 3. How a page gets built (request flow)

1. Astro reads `index.astro`. Its top "frontmatter" (between `---` lines) runs at build time. It loads projects and posts, and imports `profile.json`.
2. It wraps the page in `Base.astro` using `<Base> … </Base>`; the page body fills `<slot />`.
3. Values like `{p.name}` are replaced with data from `profile.json`.
4. CSS is bundled, the photo is converted to small WebP sizes, and everything is written to `dist/`.
5. GitHub Pages serves `dist/`.

---

## 4. File by file

### 4.1 `astro.config.mjs`
| Line | Meaning |
|---|---|
| `// @ts-check` | Lets the editor check types in this file. |
| `import { defineConfig } …` | Astro's helper that validates the config. |
| `import sitemap …` | Plug-in that creates `sitemap-index.xml` for search engines. |
| `site: 'https://vishnuuu27.github.io'` | The public domain. Used for the sitemap and full links. |
| `base: '/sharvs_portfolio'` | The site lives in a sub-folder because the repo is not named `Vishnuuu27.github.io`. This is why `url.ts` exists. |
| `integrations: [sitemap()]` | Turns the sitemap plug-in on. |

### 4.2 `package.json`
- `name`: project name.
- `scripts`: `npm run dev` (live preview while editing), `npm run build` (make `dist/`), `npm run preview` (test the built site).
- `dependencies`: `astro` (the framework), `@astrojs/sitemap`, and two font packages (`@fontsource-variable/fraunces`, `…/dm-sans`) so fonts are served from your own site instead of Google.
- `package-lock.json` pins the exact versions so builds are repeatable. Do not edit it by hand.

### 4.3 `src/utils/url.ts`
```ts
export const u = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
```
- `u` takes a path such as `/journal/`.
- `import.meta.env.BASE_URL` is the `base` from the config (`/sharvs_portfolio/`).
- `.replace(/\/$/, '')` removes the trailing slash so we do not get `//`.
- Result: `u('/journal/')` becomes `/sharvs_portfolio/journal/`. Without it, links would point to the wrong place on GitHub Pages.

### 4.4 `src/content.config.ts`
Defines the shape of your Markdown files. If a file breaks the rules, the build fails with a clear message instead of publishing something broken.
- `defineCollection({ loader: glob(...), schema })`: "read every `.md` in this folder and check its header".
- **projects** fields: `title`, `summary`, `role`, `dates`, `outcome` (text), `stack` (list of text), `order` (number, default 99, controls card order), `link` (optional).
- **journal** fields: `title`, `summary`, `date` (`z.coerce.date()` turns "2026-12-28" into a real date), `draft` (true/false, default false).
- `export const collections = { projects, journal }`: registers them so pages can call `getCollection('projects')`.

### 4.5 `src/data/profile.json`
One object with your facts. Each page reads it instead of repeating text.
- Simple text: `name`, `role`, `tagline`, `available`, `location`, `email`, `phone`, `summary`, `learning`, `interests`.
- Links: `linkedin`, `github`, `resume` (path to the PDF).
- `formEndpoint`: Formspree URL. If empty, the form falls back to your email app.
- Lists: `values` (3 About cards), `experience` (each job has `points`), `skills` (groups with `items`), `certifications`, `achievements`, `helpAreas`, `process`, `clients`.
- `servicesIntro`, `engagement`, `clientWork`: Services text. `clientWorkTodo` is empty, so no placeholder box shows.
- JSON rule: every text in `"quotes"`, commas between items, no comma after the last one.

### 4.6 `src/layouts/Base.astro` (line by line)
| Lines | Meaning |
|---|---|
| 1 and 12 | `---` fences. Code between them runs at build time and never reaches the visitor. |
| 2–3 | Loads the two fonts (CSS that defines them). |
| 4 | Loads `global.css`. |
| 5 | Imports the `u` link helper. |
| 6–7 | Gets the file URL of the main font files (`?url`) so they can be preloaded. |
| 8 | Loads `profile.json` as `p`. |
| 9 | Reads page options (`title`, `description`) passed in. If no description is given, builds one from your name, role and tagline. |
| 10 | Browser-tab title: "Page · Your name", or "Name — Role" on the home page. |
| 11 | The menu list: label and section id. |
| 13–14 | Start of the HTML page, language English (helps screen readers). |
| 16 | Character set and the viewport tag that makes it mobile-friendly. |
| 17–18 | Tab title and search-engine description. |
| 19 | **Content Security Policy**: tells the browser to load things only from your own site, plus YouTube/Vimeo frames and Formspree. Blocks injected scripts from other sites. |
| 20 | Referrer policy: shares only your domain when someone clicks away. |
| 21 | Colour of the mobile browser bar. |
| 22 | Open Graph tags: the title and description shown in link previews (WhatsApp, LinkedIn). |
| 23–24 | Preloads fonts so text does not jump when they arrive (this fixed the layout shift). |
| 25 | Tab icon. |
| 28 | "Skip to content" link for keyboard and screen-reader users (hidden until focused). |
| 29–36 | Sticky header: brand, Menu button (mobile only), navigation. Line 33 builds one link per entry in `links`; "Journal" goes to its own page, others jump to sections of the home page. Line 34 adds the résumé link. |
| 37 | `<main>` with `<slot />`: where each page's content is inserted. |
| 38–45 | Footer. `new Date().getFullYear()` keeps the © year current. LinkedIn/GitHub show "coming soon" only if the link is empty. |
| 46–51 | The only JavaScript on the site. Line 47 finds the button and menu. Line 48 toggles the menu open/closed and updates `aria-expanded` (for screen readers). Line 49 closes the menu after tapping a link. Line 50 closes it on the Escape key. |

### 4.7 `src/pages/index.astro` (home page)
**Top block (lines 1–15), runs at build time**
- 2–3: tools to load content collections and optimised images.
- 4–7: import the layout, two small components and the photo.
- 11: gets all projects, sorted by `order`.
- 12: gets journal posts that are not drafts, newest first, keeps the latest 3.
- 13: `isTodo` checks whether text starts with "TODO" (to show a yellow box).
- 14: `fmt` formats dates like "28 Dec 2026".

**Sections in the HTML (lines 16 onward)**
1. **Hero:** "Available now" badge, heading with your name, role line, tagline, three buttons, and your photo. `<Image>` creates 260/360/520px WebP versions and picks the right one (`sizes`). `loading="eager"` loads it first because it is at the top.
2. **Projects** (`id="projects"`): loops over `projects` and draws one card each, linking to its page.
3. **About:** summary, what you are learning, location, interests, and three value cards from `p.values`.
4. **Experience:** résumé download button, jobs with bullet lists, skills (`<dl>` list), and cards for education, certifications, achievements.
5. **Services:** intro, "Where I can help" cards, the four numbered steps, engagement text, client-work text, best-fit clients, and an email button.
6. **Journal:** the latest three posts and an "All posts" button.
7. **Contact:** four button-style contact links (icon, label, value) and the form.

**The contact form**
- `action` is your Formspree URL (`method="POST"`); if that is empty it uses `mailto:` instead.
- Each field has a `<label for=…>` linked to the input `id` (accessibility), and `required` plus `type="email"` give free validation.
- Formspree stores the message and emails you.

### 4.8 `src/pages/projects/[id].astro` and `journal/[id].astro`
- Square brackets mean "dynamic route": one template, many pages.
- `getStaticPaths()` lists every project (or non-draft post) and gives each its `id` (the file name). Astro builds a page per entry.
- `render(entry)` turns the Markdown body into `<Content />`.
- The template then prints the title, role, dates, outcome, tech tags, then the body.

### 4.9 `src/pages/journal/index.astro`
Lists all non-draft posts newest first, with date, title link and summary.

### 4.10 `src/pages/404.astro`
GitHub Pages shows this page for any missing address.

### 4.11 `src/components/Sprout.astro`
An inline SVG leaf drawing. `stroke="currentColor"` lets CSS colour it. `aria-hidden="true"` hides decoration from screen readers. It accepts a `class` prop (`a` or `b`) for position.

### 4.12 `src/components/Todo.astro`
Renders a yellow box with the text you pass in. It appears only where a placeholder is needed.

### 4.13 `src/styles/global.css` (by section)
1. **`:root` variables:** palette (`--forest`, `--sage`, `--cream`, `--terra`, `--butter`), fonts, radius, max width. Change a colour once and the whole site updates.
2. **Reset and base:** `box-sizing`, smooth scrolling, body font and colour, images that never overflow.
3. **Focus ring:** `:focus-visible` shows a clear outline for keyboard users.
4. **Headings:** `clamp()` makes text scale smoothly between mobile and desktop.
5. **Header and nav:** sticky bar with blur; under 820px the list becomes a drop-down controlled by the `open` class.
6. **Buttons:** `.btn`, `.primary` (terracotta), `.ghost` (outlined).
7. **Hero:** two-column grid that becomes one column on mobile; the portrait has an organic blob shape.
8. **Cards and grid:** `auto-fit/minmax` makes columns that adapt without extra media queries; hover tilts cards.
9. **Content blocks:** jobs, skills, tags, form, contact buttons, post lists.
10. **Footer.**
11. **Accessibility:** `prefers-reduced-motion` switches off animation for people who ask for that.
12. **Media in posts:** images, video and embeds scale to the page width.

Colours are chosen for contrast (checked by Lighthouse: accessibility 100).

### 4.14 Content files
- `src/content/projects/*.md`: the part between `---` lines is data (matches the schema); below it is the written description.
- `src/content/journal/*.md`: same format. `draft: true` hides the post.
- Files starting with `_` or ending in `.txt` (like `_example-media.txt`) are not posts.

### 4.15 `.github/workflows/deploy.yml`
- `on: push: branches: [main]`: run on every push to `main` (or manually with `workflow_dispatch`).
- `permissions`: lets the job publish to Pages.
- **build job:** check out the code → install Node 22 → `npm ci` (clean install from the lock file) → `npm run build` → upload `dist` as the site artefact.
- **deploy job:** waits for build, then publishes the artefact to GitHub Pages and prints the URL.

### 4.16 `.pages.yml`
Tells Pages CMS what you can edit in the browser: "Journal posts" and "Projects" with form fields that match the schema, and where uploaded images go (`public/uploads`).

### 4.17 `.gitignore`
`dist/`, `.astro/`, `node_modules/` (rebuilt automatically) and `resume-source/` (your original PDF copy) are not uploaded.

---

## 5. Quality and security design
| Area | What was done |
|---|---|
| Speed | Static HTML, no frameworks in the browser, 1 small script, WebP photo sizes, self-hosted preloaded fonts, about 100 KB per page. |
| Accessibility | Semantic tags (`header`, `nav`, `main`, `section`, `footer`), skip link, alt text, labels on form fields, focus rings, keyboard Escape closes menu, reduced-motion support. |
| SEO | Title and description per page, Open Graph tags, sitemap, `lang="en"`. |
| Security | HTTPS from GitHub, Content Security Policy, referrer policy, `rel="noopener"` on external links, no server code or stored secrets, form handled by Formspree. |
| Maintenance | Content in data/Markdown files; schema stops mistakes; automatic deploys. |

## 6. Common tasks
| I want to… | Edit |
|---|---|
| Change my tagline or contact info | `src/data/profile.json` |
| Add a job or skill | `profile.json` → `experience` / `skills` |
| Add a journal post | New file in `src/content/journal/` (or Pages CMS) |
| Add a project | New file in `src/content/projects/` |
| Change a colour | `:root` in `src/styles/global.css` |
| Change the menu items | `links` array in `Base.astro` |
| Change the photo | Replace `src/assets/sharvesh.jpg` |
| Change the résumé | Replace `public/Sharvesh-Vishnu-K-Resume.pdf` |

After editing: `npm run build` to check, then `git add .`, `git commit -m "message"`, `git push`.

## 7. Words to know
- **Frontmatter:** the `---` block at the top of a file.
- **Component:** a reusable piece of page (`Sprout`, `Todo`).
- **Slot:** the gap in a layout where page content goes.
- **Build:** turning source files into the final site.
- **Static site:** pages are made ahead of time, not on each visit.
- **CSP:** a browser rule list for what a page may load.
