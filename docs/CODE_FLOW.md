# Code flow, languages, techniques and file structure

Written for: Sharvesh, to understand how the portfolio's code runs from start to finish.
See also: [README.md](README.md) (architecture and upkeep) and [CODE_GUIDE.md](CODE_GUIDE.md) (file-by-file notes).

---

![Code flow diagram](code-flow.png)

*Editable source: [code-flow.svg](code-flow.svg).*

## 1. Short answers

| Question | Answer |
|---|---|
| **Languages** | HTML (inside Astro templates), CSS, TypeScript (2 small files), JavaScript (2 inline scripts), JSON (data), Markdown (posts and projects), YAML (deploy and editor settings), SVG (logo, icons, diagram) |
| **Framework** | Astro 7 (static site generator) on Node.js 22 |
| **Database** | **None.** The "database" is files in Git: `profile.json` and Markdown files. Git gives you version history |
| **Own API / backend** | **None.** There is no server code |
| **Outside APIs used** | Formspree (contact form), GitHub Pages and Actions (hosting and deploy), GitHub login for Pages CMS (editor) |
| **Libraries** | `astro`, `@astrojs/sitemap`, two font packages. Sharp (image resizing) comes with Astro |
| **Size of code** | About 760 lines of hand-written site code. About 210 more lines are data in `profile.json` |

## 2. Code flow, part A: build time (runs on GitHub, once per push)

```mermaid
flowchart TD
    A["git push to main"] --> B["GitHub Actions: deploy.yml"]
    B --> C["npm ci<br/>install exact packages"]
    C --> D["astro build"]
    D --> E["Read astro.config.mjs<br/>site + base + sitemap"]
    D --> F["Read content.config.ts<br/>load projects/*.md and journal/*.md"]
    F --> G{"Matches schema?<br/>title, date, problem…"}
    G -- "no" --> X["Build fails, nothing published"]
    G -- "yes" --> H["Render pages"]
    H --> H1["index.astro<br/>imports profile.json + collections"]
    H --> H2["projects/[id].astro<br/>one page per project"]
    H --> H3["journal/index + [id].astro<br/>non-draft posts only"]
    H1 & H2 & H3 --> I["Wrap in Base.astro<br/>head, CSP, menu, footer"]
    I --> J["Bundle global.css + fonts"]
    D --> K["Resize portrait to WebP sizes"]
    J & K --> L["dist/ folder: plain HTML, CSS, images"]
    L --> M["Upload artefact"] --> N["Deploy to GitHub Pages"]
```

## 3. Code flow, part B: run time (in the visitor's browser)

```mermaid
sequenceDiagram
    actor V as Visitor
    participant CDN as GitHub Pages
    participant B as Browser
    participant FS as Formspree
    V->>CDN: GET /sharvs_portfolio/
    CDN-->>B: index.html (about 18 KB)
    B->>CDN: CSS, preloaded fonts, WebP portrait
    Note over B: Page is already complete.<br/>No framework starts up.
    B->>B: Inline script 1: menu button, Escape, outside-click
    B->>B: Inline script 2: contact form handler
    V->>B: Sends contact form
    B->>B: reportValidity() + honeypot check
    B->>FS: fetch POST (FormData, Accept: application/json)
    FS-->>B: 200 OK
    B-->>V: Thank-you message (aria-live)
```

If the Formspree call fails, the script shows your email address. If `formEndpoint` is blank, it opens a prefilled `mailto:` instead.

## 4. How one page is assembled (home page example)

```text
index.astro (frontmatter, runs at build)
 ├─ getCollection('projects')  → sorted by "order"
 ├─ getCollection('journal')   → drafts removed, newest 3
 ├─ import profile.json        → name, tagline, skills, services, contact
 └─ template (HTML)
     <Base>                    ← layouts/Base.astro supplies <head>, header, footer, menu script
       <section hero>          ← photo via <Image> (WebP sizes), <Sprout/> doodles
       <section projects>      ← loop: card = problem / role / result / tools
       <section about>         ← profile.json text + 3 value cards
       <section experience>    ← loop over jobs, skills, education, certifications
       <section services>      ← loop over helpAreas + process steps
       <section journal>       ← latest posts
       <section contact>       ← contact links + <form> + form script
     </Base>
```

## 5. Techniques used

| Technique | Where | Why it matters |
|---|---|---|
| **Static site generation** | Whole project | Pages are made ahead of time: fast, free hosting, small attack surface |
| **Component and layout reuse** | `Base.astro`, `Sprout.astro`, `Todo.astro` | One header/footer for every page |
| **Data-driven templates** | `{p.name}`, `.map()` loops | Change text in one place |
| **Content collections with schema validation** | `content.config.ts` (zod) | A bad post fails the build instead of reaching visitors |
| **Dynamic routes** | `[id].astro` | One template builds every project and post page |
| **Responsive design** | CSS `clamp()`, `grid auto-fit/minmax`, `@media (max-width: 820px)` | One layout for phone and desktop |
| **Progressive enhancement** | Form posts to Formspree even without JavaScript; script adds inline feedback | Works for everyone |
| **Image optimisation** | Astro `<Image>`, `widths`, `sizes` | 157 KB photo becomes 6 to 82 KB |
| **Font strategy** | Self-hosted variable fonts, `preload` | No layout jump, no third-party requests |
| **Security headers via meta** | Content Security Policy, referrer policy | Limits what the page can load |
| **Accessibility patterns** | Skip link, labels, `aria-expanded`, `aria-live`, focus rings, reduced motion | Usable with keyboard and screen readers |
| **CI/CD** | `deploy.yml` | Push to publish, no manual upload |
| **Honeypot spam trap** | Hidden `_gotcha` input | Cheap bot filter |
| **Base-path helper** | `utils/url.ts` | Links work under `/sharvs_portfolio/` |

## 6. APIs and external services

| Service | Used for | How | Data sent |
|---|---|---|---|
| **Formspree** | Contact form | `fetch` POST to `https://formspree.io/f/mnpvwdnk` | Name, email, message typed by the visitor |
| **GitHub Pages** | Hosting | Serves the `dist/` folder | None |
| **GitHub Actions** | Build and deploy | Runs `deploy.yml` | None |
| **Pages CMS** | Browser editor (optional) | GitHub login; it commits files to the repo | None from visitors |

The site calls **no other APIs** and has no analytics or tracking scripts.

## 7. Database: what holds the data

| Data | Stored in | Format |
|---|---|---|
| Profile, skills, services, contact | `src/data/profile.json` | JSON |
| Projects | `src/content/projects/*.md` | Markdown with a header block |
| Journal posts | `src/content/journal/*.md` | Markdown with a header block |
| Photos, videos | `public/uploads/`, `src/assets/` | Files |
| Contact messages | Formspree (and your Gmail) | Stored by Formspree, not on your site |

A real database would only be needed for logins, comments or lots of dynamic content. This site has none of those.

## 8. Project structure and what each part holds

```text
sharvs_portfolio/
├─ astro.config.mjs        10 lines  CONFIG   site address, base path, sitemap
├─ package.json            20 lines  CONFIG   scripts and dependencies
├─ tsconfig.json            5 lines  CONFIG   TypeScript settings
├─ .pages.yml              42 lines  CONFIG   browser-editor form fields
├─ .github/workflows/
│   └─ deploy.yml          24 lines  CI/CD    build and publish
├─ public/                           ASSETS   copied as-is
│   ├─ favicon.svg, logo-mark.svg, logo.svg, og-image.png
│   ├─ Sharvesh-Vishnu-K-Resume.pdf
│   └─ uploads/                      photos and videos for posts
├─ src/
│   ├─ data/profile.json  210 lines  DATA     all profile facts
│   ├─ content.config.ts   31 lines  CODE     schemas for projects and posts
│   ├─ content/
│   │   ├─ projects/*.md   3 files   DATA     project write-ups
│   │   └─ journal/*.md    1 file    DATA     posts
│   ├─ layouts/Base.astro  57 lines  CODE     page frame, security policy, menu script
│   ├─ pages/                        CODE     one file per URL
│   │   ├─ index.astro    176 lines           home page and form script
│   │   ├─ 404.astro                          missing page
│   │   ├─ projects/[id].astro                project detail template
│   │   └─ journal/index.astro, [id].astro    journal list and post template
│   ├─ components/                   CODE     Sprout.astro, Todo.astro
│   ├─ utils/url.ts         2 lines  CODE     base-path helper
│   ├─ styles/global.css  141 lines  DESIGN   colours, layout, mobile rules
│   └─ assets/sharvesh.jpg           IMAGE    portrait, optimised at build
└─ docs/                             DOCS     README, guides, diagrams, logo
```

**Where the logic lives:** the only real "programs" are the build (Astro, automatic), the menu script in `Base.astro`, the form script at the bottom of `index.astro`, and the base-path helper `url.ts`. Everything else is content or styling.

## 9. Request to page: a worked example

1. You add `src/content/journal/2027-01-05-week-1.md` and push.
2. Actions runs `astro build`. The schema accepts the file (title, date, summary, draft present).
3. `journal/[id].astro` creates `/journal/2027-01-05-week-1/`. `journal/index.astro` and the home page list it (newest first).
4. `dist/` is uploaded and GitHub Pages serves it.
5. A visitor opens the link. The browser gets finished HTML, so the post appears immediately.

## 10. Languages in one line each

- **HTML:** the structure of each page (written inside `.astro` files).
- **CSS:** the look: variables, grid, mobile rules.
- **TypeScript:** typed checks in `content.config.ts` and `url.ts`.
- **JavaScript:** two small browser scripts (menu, form).
- **JSON:** the data file and package settings.
- **Markdown:** your writing, with a header block of fields.
- **YAML:** deploy steps and editor settings.
- **SVG:** logo, icons and the system diagram.
