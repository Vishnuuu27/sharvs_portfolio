// Prefixes site-internal paths with the configured base (needed for project sites on GitHub Pages).
export const u = (path: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
