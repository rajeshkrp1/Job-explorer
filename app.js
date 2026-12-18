import { computeMatch, canonicalSkill, dedupeKey, inCategory, CATEGORIES } from "./core.js";
import { SOURCES, clearCache } from "./sources.js";
import { PROFILE } from "./config.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const PAGE = 20;
const skills = Object.entries(PROFILE.skills).map(([name, level]) => ({ name: canonicalSkill(name), level }));

let cat = CATEGORIES[location.hash.slice(1)] ? location.hash.slice(1) : "react-native";
let jobs = [];
let shown = PAGE;
let loadId = 0;
const counts = {};

const profileFor = (c) => ({
  ...PROFILE,
  skills,
  roles: PROFILE.roles?.[c] ?? [],
  coreTerms: CATEGORIES[c].coreTerms,
  adjTerms: CATEGORIES[c].adjTerms,
  categoryLabel: CATEGORIES[c].label,
});

// ── Helpers ─────────────────────────────────────────────────────────
function ago(iso) {
  if (!iso) return "";
  const h = (Date.now() - new Date(iso)) / 3.6e6;
  if (h < 1) return "just now";
  if (h < 24) return `${Math.round(h)}h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "1 day ago" : `${d} days ago`;
}
function salary(j) {
  if (!j.salary_min && !j.salary_max) return j.salary_text ? esc(j.salary_text) : "";
  const sym = { USD: "$", EUR: "€", GBP: "£", INR: "₹" }[j.salary_currency] ?? (j.salary_currency ? j.salary_currency + " " : "");
  const k = (n) => (j.salary_currency === "INR" && n >= 100000 ? `${+(n / 100000).toFixed(1)}L` : n >= 1000 ? `${Math.round(n / 1000)}k` : n);
  return j.salary_min && j.salary_max && j.salary_min !== j.salary_max ? `${sym}${k(j.salary_min)} – ${k(j.salary_max)}` : `${sym}${k(j.salary_min || j.salary_max)}`;
}
const tone = (n) => (n >= 80 ? "good" : n >= 60 ? "accent" : n >= 40 ? "warn" : "bad");
const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const ICON = {
  pin: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.1-7-11a7 7 0 0 1 14 0c0 4.9-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  mode: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  exp: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/></svg>',
  pay: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2s1.3 1.7 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2m0 8v2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
};

function ring(score) {
  const r = 22, c = 2 * Math.PI * r;
  return `<div class="ring ${tone(score)}" title="Overall match">
    <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="${r}" class="track"/><circle cx="26" cy="26" r="${r}" class="val" stroke-dasharray="${(score / 100) * c} ${c}"/></svg>
    <span>${score}<small>%</small></span></div>`;
}

// ── Fetch for the selected category, live ───────────────────────────
async function load(force = false) {
  const id = ++loadId;
  const c = cat;
  if (force) clearCache();
  $("#refresh").disabled = true;
  $("#refresh").classList.add("spinning");
  $("#status").innerHTML = SOURCES.map((s) => `<li id="src-${s.id}"><span class="dot spin"></span><b>${s.name}</b><em>loading…</em></li>`).join("");
  $("#list").innerHTML = '<div class="skeleton"></div>'.repeat(4);
  $("#summary").textContent = `Fetching the latest ${CATEGORIES[c].label} jobs…`;
  setStats(null);

  const results = await Promise.allSettled(SOURCES.map((s) => s.fetch(c)));
  if (id !== loadId) return; // a newer load started (user switched category)

  const seen = new Map();
  results.forEach((r, i) => {
    const s = SOURCES[i];
    const li = $(`#src-${s.id}`);
    if (r.status === "rejected") {
      li.className = "err";
      li.innerHTML = `<span class="dot"></span><b>${s.name}</b><em title="${esc(r.reason?.message ?? r.reason)}">unavailable</em>`;
      return;
    }
    const inCat = r.value.filter((j) => inCategory(j, c));
    li.className = "ok";
    li.innerHTML = `<span class="dot"></span><b>${s.name}</b><em>${inCat.length} job${inCat.length === 1 ? "" : "s"}</em>`;
    li.title = s.note;
    for (const j of inCat) {
      const key = dedupeKey(j.title, j.company, j.location);
      if (!seen.has(key)) seen.set(key, j);
    }
  });

  const prof = profileFor(c);
  jobs = [...seen.values()].map((j) => ({ ...j, match: computeMatch(j, prof) }));
  counts[c] = jobs.length;
  updateTabs();
  $("#fetched").textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  $("#refresh").disabled = false;
  $("#refresh").classList.remove("spinning");

  if (!jobs.length) {
    const allFailed = results.every((r) => r.status === "rejected");
    $("#summary").textContent = "";
    $("#list").innerHTML = `<div class="empty"><div class="empty-icon">${allFailed ? "⚠︎" : "∅"}</div><b>${allFailed ? "Couldn't reach any job API" : `No ${CATEGORIES[c].label} jobs right now`}</b><p>${allFailed ? "Check your connection and press Refresh." : "These free boards don't have openings in this category at the moment. Try another category or check back later."}</p></div>`;
    setStats([]);
    renderSkills();
    return;
  }
  shown = PAGE;
  render();
  renderSkills();
}

function setStats(list) {
  const set = (id, v) => ($(id).textContent = v);
  if (!list) { ["#s-total", "#s-strong", "#s-remote", "#s-new"].forEach((i) => set(i, "–")); set("#s-total-sub", " "); return; }
  set("#s-total", list.length);
  set("#s-total-sub", `${CATEGORIES[cat].label} openings`);
  set("#s-strong", list.filter((j) => j.match.overall >= 75).length);
  set("#s-remote", list.length ? `${Math.round((list.filter((j) => j.work_mode === "remote").length / list.length) * 100)}%` : "–");
  set("#s-new", list.filter((j) => j.posted_at && Date.now() - new Date(j.posted_at) < 8.64e7).length);
}

function updateTabs() {
  $$(".cats button").forEach((b) => {
    b.classList.toggle("active", b.dataset.cat === cat);
    b.setAttribute("aria-selected", b.dataset.cat === cat);
    const n = counts[b.dataset.cat];
    b.querySelector("small").textContent = n == null ? "" : n;
  });
}

// ── Filters + list ──────────────────────────────────────────────────
function filtered() {
  const q = $("#q").value.trim().toLowerCase();
  const mode = $("#mode").value;
  const min = Number($("#min").value);
  const days = Number($("#days").value);
  const src = $("#source").value;
  const mncOnly = $("#mnc").checked;
  const now = Date.now();
  const list = jobs.filter((j) =>
    (!q || `${j.title} ${j.company} ${j.location} ${j.skills.join(" ")}`.toLowerCase().includes(q)) &&
    (!mode || j.work_mode === mode) &&
    j.match.overall >= min &&
    (!days || !j.posted_at || now - new Date(j.posted_at) <= days * 8.64e7) &&
    (!src || j.source === src) &&
    (!mncOnly || j.mnc));
  const date = (j) => (j.posted_at ? new Date(j.posted_at).getTime() : 0);
  const sort = $("#sort").value;
  if (sort === "latest") list.sort((a, b) => date(b) - date(a));
  else if (sort === "salary") list.sort((a, b) => (b.salary_max || b.salary_min || 0) - (a.salary_max || a.salary_min || 0));
  else list.sort((a, b) => b.match.overall - a.match.overall || date(b) - date(a));
  return list;
}

function card(j) {
  const m = j.match;
  const exp = j.experience_min != null ? `${j.experience_min}${j.experience_max ? "–" + j.experience_max : "+"} yrs` : "";
  const pay = salary(j);
  const src = SOURCES.find((s) => s.id === j.source);
  const initials = esc(j.company.replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "?");
  const h = hue(j.company);
  const mode = j.work_mode === "unknown" || /^remote/i.test(j.location || "") ? "" : j.work_mode === "onsite" ? "On-site" : j.work_mode[0].toUpperCase() + j.work_mode.slice(1);
  const pills = [...m.matched.slice(0, 5).map((s) => `<span class="pill have">✓ ${esc(s)}</span>`), ...m.missing.slice(0, 4).map((s) => `<span class="pill miss">${esc(s)}</span>`)].join("");
  return `<article class="card">
    <div class="card-main">
      <div class="logo" style="--h:${h}">${j.logo ? `<img src="${esc(j.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.textContent='${initials}'">` : initials}</div>
      <div class="info">
        <h3><a href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">${esc(j.title)}</a></h3>
        <div class="company">${esc(j.company)}${j.mnc ? '<span class="badge">MNC</span>' : ""}${Date.now() - new Date(j.posted_at || 0) < 8.64e7 ? '<span class="badge new">New</span>' : ""}</div>
        <div class="meta">
          <span>${ICON.pin}${esc(j.location || "Location not stated")}</span>
          ${mode ? `<span>${ICON.mode}${mode}</span>` : ""}
          ${exp ? `<span>${ICON.exp}${exp}</span>` : ""}
          ${pay ? `<span class="pay">${ICON.pay}${pay}</span>` : ""}
          ${j.posted_at ? `<span>${ICON.clock}${ago(j.posted_at)}</span>` : ""}
        </div>
        ${pills ? `<div class="pills">${pills}</div>` : ""}
      </div>
      ${ring(m.overall)}
    </div>
    <details>
      <summary>Why this match</summary>
      <div class="why">
        <div class="mini">
          ${[["Skills", m.skill], ["Experience", m.experience], ["Role", m.role], ["Location", m.location]].map(([l, v]) => `<div><span>${l}</span><i><b class="${tone(v)}" style="width:${Math.max(3, v)}%"></b></i><em>${v}%</em></div>`).join("")}
        </div>
        <ul>${m.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        ${j.summary ? `<p class="excerpt">${esc(j.summary)}…</p>` : ""}
      </div>
    </details>
    <div class="card-foot">
      <span class="via">via <a href="${esc(src?.home)}" target="_blank" rel="noopener">${esc(src?.name ?? j.source)}</a></span>
      <a class="btn primary" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Apply now
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17 17 7M8 7h9v9"/></svg></a>
    </div>
  </article>`;
}

function render() {
  const list = filtered();
  setStats(list);
  $("#summary").innerHTML = `<b>${list.length}</b> ${CATEGORIES[cat].label} job${list.length === 1 ? "" : "s"}${list.length !== jobs.length ? ` <span>of ${jobs.length}</span>` : ""}`;
  $("#list").innerHTML = list.length
    ? list.slice(0, shown).map(card).join("") + (list.length > shown ? `<button id="more" class="btn more">Show ${Math.min(PAGE, list.length - shown)} more</button>` : "")
    : `<div class="empty"><div class="empty-icon">⌕</div><b>No jobs match these filters</b><p>Try a lower minimum match, a longer date range, or clear the search.</p></div>`;
  $("#more")?.addEventListener("click", () => { shown += PAGE; render(); });
}

function renderSkills() {
  const counts = {};
  jobs.forEach((j) => j.skills.forEach((s) => (counts[s] = (counts[s] || 0) + 1)));
  const mine = new Set(skills.map((s) => s.name));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const max = top[0]?.[1] || 1;
  $("#skills-cat").textContent = CATEGORIES[cat].label;
  $("#skills").innerHTML = top.length
    ? top.map(([s, n]) => `<li class="${mine.has(s) ? "s-have" : "s-gap"}"><span>${esc(s)}</span><i><b style="width:${(n / max) * 100}%"></b></i><small>${Math.round((n / jobs.length) * 100)}%</small></li>`).join("")
    : "<li class='none'>No data yet</li>";
}

// ── Events ──────────────────────────────────────────────────────────
$$(".cats button").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.cat === cat) return;
  cat = b.dataset.cat;
  history.replaceState(null, "", `#${cat}`);
  updateTabs();
  load();
}));
["#q", "#mode", "#min", "#days", "#source", "#sort", "#mnc"].forEach((id) => $(id).addEventListener("input", () => { shown = PAGE; render(); }));
$("#min").addEventListener("input", () => ($("#minv").textContent = `${$("#min").value}%`));
$("#refresh").addEventListener("click", () => load(true));
$("#source").innerHTML = '<option value="">All sources</option>' + SOURCES.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
updateTabs();
load();
