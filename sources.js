// Free, key-less job APIs, called straight from the browser.
// Broad feeds (Remotive, Arbeitnow) are fetched once per page load and reused for every category;
// keyword APIs (Jobicy, Himalayas) are fetched per category. "Refresh" clears everything.
import { detectWorkMode, extractExperience, extractSkills, isEngTitle, mncFor, stripHtml, CATEGORIES } from "./core.js";

const isUrl = (u) => typeof u === "string" && /^https?:\/\//i.test(u);
const toIso = (v) => {
  if (v == null || v === "") return null;
  const d = typeof v === "number" ? new Date(v < 1e12 ? v * 1000 : v) : new Date(v);
  return isNaN(d) ? null : d.toISOString();
};

async function getJson(url, timeoutMs = 20000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: "no-store", signal: ctrl.signal, headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(res.status === 429 ? "rate limited (429) — try again in a few minutes" : `HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    if (e.name === "AbortError") throw new Error("timed out");
    if (e instanceof TypeError) throw new Error("blocked by the browser or network (CORS/offline)");
    throw e;
  } finally {
    clearTimeout(t);
  }
}

export function makeJob(source, id, f) {
  const text = stripHtml(f.description);
  const exp = extractExperience(text);
  const title = stripHtml(f.title);
  return {
    id: `${source}:${id}`,
    source,
    title,
    company: String(f.company || "Unknown company").trim(),
    logo: isUrl(f.logo) ? f.logo : null,
    location: f.location || null,
    work_mode: f.mode || detectWorkMode(f.location, title, text.slice(0, 600)),
    experience_min: exp.min,
    experience_max: exp.max,
    salary_min: Number(f.salaryMin) || null,
    salary_max: Number(f.salaryMax) || null,
    salary_currency: f.currency || null,
    salary_text: f.salaryText || null,
    summary: text.replace(/\s+/g, " ").slice(0, 300),
    body: `${text} ${(f.tags || []).join(" ")}`.toLowerCase().slice(0, 8000),
    skills: extractSkills(`${title} ${text} ${(f.tags || []).join(" ")}`),
    url: f.url,
    posted_at: toIso(f.posted),
    mnc: mncFor(f.company)?.name ?? null,
  };
}

const cache = new Map();
export const clearCache = () => cache.clear();
const once = (key, fn) => {
  if (!cache.has(key)) cache.set(key, fn().catch((e) => { cache.delete(key); throw e; }));
  return cache.get(key);
};

export const SOURCES = [
  {
    id: "remotive",
    name: "Remotive",
    home: "https://remotive.com",
    note: "Remote jobs worldwide. Remotive delays listings by 24h.",
    fetch: () => once("remotive", async () => {
      const d = await getJson("https://remotive.com/api/remote-jobs?category=software-dev");
      return (d.jobs ?? []).filter((j) => isUrl(j.url) && isEngTitle(j.title)).map((j) =>
        makeJob("remotive", j.id, {
          title: j.title, company: j.company_name, logo: j.company_logo, url: j.url, posted: j.publication_date, mode: "remote",
          location: j.candidate_required_location ? `Remote (${j.candidate_required_location})` : "Remote",
          description: j.description, tags: j.tags, salaryText: j.salary,
        }));
    }),
  },
  {
    id: "arbeitnow",
    name: "Arbeitnow",
    home: "https://www.arbeitnow.com",
    note: "Europe + remote, from company job boards.",
    fetch: () => once("arbeitnow", async () => {
      const pages = await Promise.all([1, 2, 3].map((p) => getJson(`https://www.arbeitnow.com/api/job-board-api?page=${p}`).catch((e) => (p === 1 ? Promise.reject(e) : { data: [] }))));
      return pages.flatMap((d) => d.data ?? []).filter((j) => isUrl(j.url) && isEngTitle(j.title)).map((j) =>
        makeJob("arbeitnow", j.slug, {
          title: j.title, company: j.company_name, url: j.url, posted: j.created_at, description: j.description, tags: j.tags,
          location: j.location || (j.remote ? "Remote" : null), mode: j.remote ? "remote" : undefined,
        }));
    }),
  },
  {
    id: "jobicy",
    name: "Jobicy",
    home: "https://jobicy.com",
    note: "Remote jobs, searched by keyword for the selected category.",
    fetch: (cat) => once(`jobicy:${cat}`, async () => {
      const res = await Promise.all(CATEGORIES[cat].queries.map((t) => getJson(`https://jobicy.com/api/v2/remote-jobs?count=50&tag=${encodeURIComponent(t)}`).then((d) => d, (e) => ({ error: e }))));
      if (res.every((r) => r.error)) throw res[0].error;
      const all = [...new Map(res.flatMap((d) => d.jobs ?? []).map((j) => [j.id, j])).values()];
      return all.filter((j) => isUrl(j.url) && isEngTitle(j.jobTitle)).map((j) =>
        makeJob("jobicy", j.id, {
          title: j.jobTitle, company: j.companyName, logo: j.companyLogo, url: j.url, posted: j.pubDate,
          location: j.jobGeo ? `Remote (${j.jobGeo})` : "Remote", mode: "remote",
          description: `${j.jobDescription || j.jobExcerpt || ""} ${j.jobLevel || ""}`,
          salaryMin: j.annualSalaryMin ?? j.salaryMin, salaryMax: j.annualSalaryMax ?? j.salaryMax, currency: j.salaryCurrency,
        }));
    }),
  },
  {
    id: "himalayas",
    name: "Himalayas",
    home: "https://himalayas.app",
    note: "Remote jobs, newest matches for the selected category.",
    fetch: (cat) => once(`himalayas:${cat}`, async () => {
      const res = await Promise.all(CATEGORIES[cat].queries.map((q) => getJson(`https://himalayas.app/jobs/api/search?q=${encodeURIComponent(q)}&sort=recent`).then((d) => d, (e) => ({ error: e }))));
      if (res.every((r) => r.error)) throw res[0].error;
      return [...new Map(res.flatMap((d) => d.jobs ?? []).map((j) => [j.guid || j.applicationLink, j])).values()]
        .map((j) => ({ ...j, link: j.applicationLink || j.guid }))
        .filter((j) => isUrl(j.link) && isEngTitle(j.title))
        .map((j) => makeJob("himalayas", j.guid || j.link, {
          title: j.title, company: j.companyName, logo: j.companyLogo, url: j.link, posted: j.pubDate, mode: "remote",
          location: Array.isArray(j.locationRestrictions) && j.locationRestrictions.length ? `Remote (${j.locationRestrictions.map((l) => l.name ?? l).slice(0, 3).join(", ")})` : "Remote (Worldwide)",
          description: `${j.description || j.excerpt || ""} ${(j.seniority || []).join(" ")}`,
          salaryMin: j.minSalary, salaryMax: j.maxSalary, currency: j.currency,
        }));
    }),
  },
];
