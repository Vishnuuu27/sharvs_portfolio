<div align="center">

<img src="logo.png" alt="Sharvesh logo" width="420">

# Portfolio: architecture and maintenance guide

**Sharvesh Vishnu K · AI/ML Engineer · Chennai, India**

![Astro](https://img.shields.io/badge/Astro-static%20site-1F3D2B?style=for-the-badge&logo=astro&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/Hosting-GitHub%20Pages-A9BFA0?style=for-the-badge&logo=github&logoColor=1F3D2B)
![Lighthouse](https://img.shields.io/badge/Lighthouse-100%20%C2%B7%20100%20%C2%B7%20100%20%C2%B7%20100-C8663E?style=for-the-badge&logo=lighthouse&logoColor=white)
![No server](https://img.shields.io/badge/Backend-none-F2D98B?style=for-the-badge&labelColor=1F3D2B)

[**Live site**](https://vishnuuu27.github.io/sharvs_portfolio/) · [**Repository**](https://github.com/Vishnuuu27/sharvs_portfolio) · [**Code walkthrough**](CODE_GUIDE.md) · [**Code flow**](CODE_FLOW.md) · [**Edit in browser**](https://app.pagescms.org)

</div>

---

## Contents
1. [What this is](#1-what-this-is)
2. [System design](#2-system-design)
3. [How a change reaches the internet](#3-how-a-change-reaches-the-internet)
4. [How the contact form works](#4-how-the-contact-form-works)
5. [Folder map](#5-folder-map)
6. [Tech stack](#6-tech-stack)
7. [Update the site](#7-update-the-site-cheat-sheet)
8. [Quality, accessibility and security](#8-quality-accessibility-and-security)
9. [Troubleshooting](#9-troubleshooting)
10. [Open items](#10-open-items)

> **Tip:** this page uses collapsible sections. Click any line starting with ▶ to expand it. The diagrams below render directly on GitHub.

---

## 1. What this is

A personal portfolio with three jobs: help me get hired, attract clients, and build my personal brand.

| Visitor wants to… | Where they find it |
|---|---|
| Know who I am and what I build | Home hero |
| See proof of work | Projects (problem, role, result, tools) |
| Check my background | Experience, skills, education, certifications |
| Hire me for a project | Services, then Contact |
| Follow what I am learning | Journal |
| Take my CV | Résumé PDF button (header, hero, experience) |

## 2. System design

![System design diagram](system-design.png)

![Code flow diagram](code-flow.png)

*Editable source: [system-design.svg](system-design.svg).*

**Principle:** the site is built once, at publish time, into plain files. Nothing runs on a server when someone visits. That keeps it fast, cheap (free) and hard to attack.

```mermaid
flowchart LR
    subgraph A["1 · Author"]
      V["VS Code + Git"]
      C["Pages CMS<br/>(browser editor)"]
      F[("Content files<br/>JSON · Markdown · images")]
    end
    subgraph G["2 · GitHub"]
      R["Repo<br/>sharvs_portfolio"]
      X["Actions<br/>npm ci → astro build"]
    end
    subgraph H["3 · Hosting"]
      P["GitHub Pages<br/>static files · HTTPS"]
    end
    subgraph U["4 · Visitor"]
      B["Browser"]
    end
    FS["Formspree"] --> M["Gmail inbox"]

    F --> V --> R
    C -->|commit| R
    R -->|push triggers| X -->|dist/| P --> B
    B -->|contact form| FS
```

### Design decisions

<details>
<summary>▶ Why a static site (Astro) instead of WordPress or a full web app?</summary>

- **Speed:** pages are ready-made HTML, about 100 KB each, with one tiny script.
- **Security:** no database, no login page and no server code to exploit.
- **Cost:** GitHub Pages is free and Formspree has a free tier.
- **Maintenance:** no plug-ins to update. Content is plain files with version history.
- **Trade-off:** dynamic features (comments, accounts) need an outside service. Not needed here.
</details>

<details>
<summary>▶ Why content is separated from design</summary>

| Layer | Files | Who changes it |
|---|---|---|
| Facts and copy | `src/data/profile.json` | Me, often |
| Posts and projects | `src/content/**/*.md` | Me, weekly |
| Layout and behaviour | `src/pages`, `src/layouts`, `src/components` | Rarely |
| Look and feel | `src/styles/global.css` | Rarely |

A schema (`src/content.config.ts`) checks every post and project at build time, so a typo cannot silently break the live site.
</details>

<details>
<summary>▶ Why the site lives under /sharvs_portfolio/</summary>

The repository is named `sharvs_portfolio`, so GitHub serves it as a project site. `base: '/sharvs_portfolio'` in `astro.config.mjs` and the helper `src/utils/url.ts` add that prefix to every link, image and file. To use the root address `vishnuuu27.github.io`, the repo would have to be named `Vishnuuu27.github.io`.
</details>

## 3. How a change reaches the internet

```mermaid
sequenceDiagram
    autonumber
    actor Me
    participant CMS as Pages CMS / VS Code
    participant GH as GitHub repo (main)
    participant CI as GitHub Actions
    participant Pages as GitHub Pages
    actor Visitor
    Me->>CMS: Write post or edit profile.json
    CMS->>GH: Commit and push
    GH->>CI: Push event starts deploy.yml
    CI->>CI: npm ci, astro build (checks schema, optimises photo)
    CI->>Pages: Upload dist/ and publish
    Visitor->>Pages: Opens the site over HTTPS
    Pages-->>Visitor: Ready-made HTML, CSS, images
```

Typical time from save to live: **about one minute**. Watch progress in the repo's **Actions** tab.

## 4. How the contact form works

```mermaid
sequenceDiagram
    actor V as Visitor
    participant JS as Page script
    participant FS as Formspree
    participant G as My Gmail
    V->>JS: Fills the form, presses Send
    JS->>JS: Browser validation, honeypot check
    alt endpoint configured (current)
        JS->>FS: POST message (JSON)
        FS->>G: Email notification
        FS-->>JS: OK
        JS-->>V: "Thank you! Your message was sent."
    else request fails
        JS-->>V: Shows my email address to write directly
    else endpoint blank
        JS-->>V: Opens email app with a prefilled message
    end
```

- The form address is `formEndpoint` in `src/data/profile.json`.
- A hidden `_gotcha` field catches simple bots. Turn on Formspree's own spam protection too.
- A line under the form always shows my email address as a backup.

## 5. Folder map

<details open>
<summary>▶ Click to collapse the tree</summary>

```text
sharvs_portfolio/
├─ astro.config.mjs            site URL, base path, sitemap
├─ package.json                scripts + dependencies
├─ .pages.yml                  what Pages CMS lets me edit
├─ .github/workflows/deploy.yml   build + publish on every push
├─ public/                     served as-is
│  ├─ logo-mark.svg · logo.svg · favicon.svg · og-image.png
│  ├─ Sharvesh-Vishnu-K-Resume.pdf
│  └─ uploads/                 photos and videos added through the editor
├─ src/
│  ├─ assets/sharvesh.jpg      portrait (converted to WebP sizes at build)
│  ├─ data/profile.json        contact, experience, skills, services text
│  ├─ content.config.ts        rules for project + journal files
│  ├─ content/projects/*.md    one file per project
│  ├─ content/journal/*.md     one file per post
│  ├─ layouts/Base.astro       head, security policy, menu, footer
│  ├─ components/              Sprout.astro, Todo.astro
│  ├─ pages/                   index, 404, projects/[id], journal/index, journal/[id]
│  ├─ styles/global.css        palette, layout, mobile rules
│  └─ utils/url.ts             adds the base path to links
└─ docs/                       this guide, diagrams, logo
```
</details>

## 6. Tech stack

| Area | Choice | Reason |
|---|---|---|
| Framework | **Astro 7** | Ships almost no JavaScript, content collections built in |
| Language | HTML, CSS, TypeScript, one inline script | Nothing heavy in the browser |
| Content | JSON and Markdown | Easy to edit, tracked in Git |
| Fonts | Fraunces (headings), DM Sans (body), self-hosted and preloaded | Privacy, speed, no layout jump |
| Images | Astro image service → WebP in 4 sizes | Portrait drops from 157 KB to 6–82 KB |
| Hosting | GitHub Pages | Free, HTTPS, global CDN |
| CI/CD | GitHub Actions | Auto deploy on push |
| Form | Formspree | No backend needed |
| Editing UI | Pages CMS | Browser editor that signs in with GitHub |

**Brand palette:** forest `#1F3D2B` · sage `#A9BFA0` · cream `#F7F3E8` · terracotta `#C8663E` · butter `#F2D98B`

## 7. Update the site: cheat sheet

| I want to… | Do this |
|---|---|
| Publish a journal post | Pages CMS → Journal posts → Add entry. Or add `src/content/journal/YYYY-MM-DD-title.md`. Use `draft: true` to hide it. |
| Add a project | Pages CMS → Projects, or a new file in `src/content/projects/` |
| Change tagline, skills, experience, links | Edit `src/data/profile.json` |
| Show a demo or repo button on a project | Fill the optional `demo` / `repo` fields |
| Replace résumé or photo | Replace `public/Sharvesh-Vishnu-K-Resume.pdf` or `src/assets/sharvesh.jpg` |
| Change a colour | Edit variables at the top of `src/styles/global.css` |

<details>
<summary>▶ Journal post template</summary>

```markdown
---
title: Your post title
date: 2027-01-05
summary: One line shown in the list.
draft: false
---
Write your post here. Leave a blank line between paragraphs.

![Photo description](/sharvs_portfolio/uploads/photo.jpg)

<iframe src="https://www.youtube.com/embed/VIDEO_ID" title="Video title" allowfullscreen></iframe>
```
</details>

<details>
<summary>▶ Update from my PC (commands)</summary>

```bash
npm install            # once
npm run dev            # live preview while editing
npm run build          # check it builds
git add .
git commit -m "New post"
git push               # site updates in about a minute
```
</details>

## 8. Quality, accessibility and security

**Measured with Lighthouse on 29 Dec 2026** (live site, before the latest content edits; the local re-test after them scored 100 for performance, accessibility and best practices).

| Category | Score | Notes |
|---|---|---|
| Performance | 100 | Layout shift fixed by preloading fonts |
| Accessibility | 100 | Skip link, labelled fields, focus rings, keyboard menu |
| Best practices | 100 | No console errors |
| SEO | 100 | Titles, descriptions, Open Graph, sitemap |

<details>
<summary>▶ Security measures</summary>

- HTTPS enforced by GitHub Pages
- Content Security Policy (meta tag) limiting what the page can load; connects only to Formspree
- Referrer policy `strict-origin-when-cross-origin`
- External links use `rel="noopener"`
- No server code, database, login or secrets in the repo
- **Known gaps:** the policy allows inline scripts (the menu and form scripts are inline); `npm audit` reports build-time warnings in Astro's image tool that never reach visitors; phone and email are public by choice, so expect some spam.
- **To do on my side:** two-factor authentication on GitHub, spam protection on Formspree.
</details>

<details>
<summary>▶ Accessibility checklist</summary>

- [x] Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`)
- [x] "Skip to content" link
- [x] Alt text on the portrait, decorative icons hidden from screen readers
- [x] Every form field has a label; status messages use `aria-live`
- [x] Visible focus outline; menu closes with Escape
- [x] Tap targets at least 44 px on mobile
- [x] Animation switches off with *reduce motion*
</details>

## 9. Troubleshooting

<details>
<summary>▶ The site did not update after I pushed</summary>

Open the repo's **Actions** tab. A red cross means the build failed; open it to read the message. The usual cause is a mistake in a post's header (missing `title`, wrong date). Fix the file and push again. Also refresh with Ctrl+F5.
</details>

<details>
<summary>▶ Links or images are broken on the live site</summary>

Internal links need the `/sharvs_portfolio/` prefix. In code use `u('/path')` from `src/utils/url.ts`. In Markdown posts write images as `/sharvs_portfolio/uploads/name.jpg`.
</details>

<details>
<summary>▶ The contact form message did not arrive</summary>

Check Formspree's dashboard and your Gmail spam folder. Confirm the form's email address was verified. The visitor is shown my email address if sending fails.
</details>

<details>
<summary>▶ Pages CMS shows a wrong field</summary>

Settings live in `.pages.yml`. Fix the field name there so it matches the headers in `src/content.config.ts`.
</details>

## 10. Open items

- [ ] Demo and repository links for projects (left out on purpose)
- [ ] Confirm "time-consuming", "data-entry errors" and "more consistent" wording before adding it to project descriptions
- [ ] Turn on GitHub two-factor authentication and Formspree spam protection
- [ ] Optional: custom domain, click-to-reveal phone number

---

<div align="center"><sub>Built with Astro · Hosted on GitHub Pages · Designed to stay simple</sub></div>
