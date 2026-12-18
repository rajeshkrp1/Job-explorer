import { computeMatch, canonicalSkill, dedupeKey } from "./core.js";
import { SOURCES } from "./sources.js";
import { PROFILE } from "./config.js";

const profile = {
  ...PROFILE,
  skills: Object.entries(PROFILE.skills).map(([name, level]) => ({ name: canonicalSkill(name), level })),
};

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const PAGE = 25;
let jobs = [];
let shown = PAGE;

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
  const k = (n) => (n >= 1000 ? `${Math.round(n / 1000)}k` : n);
  return j.salary_min && j.salary_max && j.salary_min !== j.salary_max ? `${sym}${k(j.salary_min)}–${k(j.salary_max)}` : `${sym}${k(j.salary_min || j.salary_max)}`;
}

const tone = (n) => (n >= 80 ? "good" : n >= 60 ? "accent" : n >= 40 ? "warn" : "bad");

// ── Fetch everything, live ──────────────────────────────────────────
async function load() {
  $("#refresh").disabled = true;
  $("#status").innerHTML = SOURCES.map((s) => `<span class="chip" id="src-${s.id}"><span class="dot spin"></span>${s.name}</span>`).join("");
  $("#list").innerHTML = '<div class="skeleton"></div>'.repeat(4);
  $("#summary").textContent = "Fetching the latest jobs…";

  const seen = new Map();
  const results = await Promise.allSettled(SOURCES.map(async (s) => {
    const list = await s.fetch();
    const chip = $(`#src-${s.id}`);
    chip.className = "chip ok";
    chip.innerHTML = `<span class="dot"></span>${s.name} · ${list.length}`;
    chip.title = s.note;
    return list;
  }));
  results.forEach((r, i) => {
    const s = SOURCES[i];
    if (r.status === "rejected") {
      const chip = $(`#src-${s.id}`);
      chip.className = "chip err";
      chip.innerHTML = `<span class="dot"></span>${s.name} · failed`;
      chip.title = `${s.name}: ${r.reason?.message ?? r.reason}`;
      return;
    }
    for (const j of r.value) {
      const key = dedupeKey(j.title, j.company, j.location);
      if (!seen.has(key)) seen.set(key, j);
    }
  });

  jobs = [...seen.values()].map((j) => ({ ...j, match: computeMatch(j, profile) }));
  $("#fetched").textContent = `Fetched ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  $("#refresh").disabled = false;
  const failed = results.filter((r) => r.status === "rejected").length;
  if (!jobs.length && failed === SOURCES.length) {
    $("#list").innerHTML = `<div class="empty"><b>Couldn't reach any job API.</b><br>Check your internet connection, then press Refresh. Hover a red source above to see why it failed.</div>`;
    $("#summary").textContent = "";
    return;
  }
  shown = PAGE;
  render();
  renderSkills();
}

// ── Filters + list ──────────────────────────────────────────────────
// "Recommended for me": a strong overall match, a mobile-focused role, the right seniority, and experience that fits.
const isRecommended = (j) => j.match.overall >= 65 && j.match.role >= 85 && j.match.seniority >= 60 && j.match.experience >= 45;

function filtered() {
  const q = $("#q").value.trim().toLowerCase();
  const mode = $("#mode").value;
  const min = Number($("#min").value);
  const days = Number($("#days").value);
  const src = $("#source").value;
  const mncOnly = $("#mnc").checked;
  const recOnly = $("#rec").checked;
  const now = Date.now();
  let list = jobs.filter((j) =>
    (!q || `${j.title} ${j.company} ${j.location} ${j.skills.join(" ")}`.toLowerCase().includes(q)) &&
    (!mode || j.work_mode === mode) &&
    j.match.overall >= min &&
    (!days || !j.posted_at || now - new Date(j.posted_at) <= days * 8.64e7) &&
    (!src || j.source === src) &&
    (!mncOnly || j.mnc) &&
    (!recOnly || isRecommended(j)));
  const sort = $("#sort").value;
  const date = (j) => (j.posted_at ? new Date(j.posted_at).getTime() : 0);
  if (sort === "latest") list.sort((a, b) => date(b) - date(a));
  else if (sort === "salary") list.sort((a, b) => (b.salary_max || b.salary_min || 0) - (a.salary_max || a.salary_min || 0));
  else list.sort((a, b) => b.match.overall - a.match.overall || date(b) - date(a));
  return list;
}

function card(j) {
  const m = j.match;
  const exp = j.experience_min != null ? `${j.experience_min}${j.experience_max ? "–" + j.experience_max : "+"} yrs` : "";
  const pay = salary(j);
  const srcName = SOURCES.find((s) => s.id === j.source)?.name ?? j.source;
  const initials = esc(j.company.slice(0, 2).toUpperCase());
  return `<article class="card">
    <div class="logo">${j.logo ? `<img src="${esc(j.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('${initials}'))">` : initials}</div>
    <div class="body">
      <div class="top">
        <div><h3>${esc(j.title)}</h3><div class="muted">${esc(j.company)}${j.mnc ? ' <span class="tag accent">MNC</span>' : ""}</div></div>
        <span class="score ${tone(m.overall)}" title="Overall match">${m.overall}%</span>
      </div>
      <div class="tags">
        <span class="tag">${esc(j.location || "Location not stated")}</span>
        ${j.work_mode !== "unknown" && !/^remote/i.test(j.location || "") ? `<span class="tag">${j.work_mode === "onsite" ? "On-site" : j.work_mode[0].toUpperCase() + j.work_mode.slice(1)}</span>` : ""}
        ${exp ? `<span class="tag">${exp}</span>` : ""}
        ${pay ? `<span class="tag good">${pay}</span>` : ""}
      </div>
      <div class="bars">
        ${[["Skills", m.skill], ["Experience", m.experience], ["Role", m.role], ["Location", m.location]].map(([l, v]) => `<div><span>${l} ${v}%</span><i><b class="${tone(v)}" style="width:${Math.max(3, v)}%"></b></i></div>`).join("")}
      </div>
      ${m.missing.length ? `<p class="muted small"><b>Missing:</b> ${esc(m.missing.slice(0, 6).join(", "))}</p>` : ""}
      <details><summary>Why this match</summary>
        <ul>${m.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>
        ${m.matched.length ? `<div class="tags">${m.matched.map((s) => `<span class="tag good">${esc(s)}</span>`).join("")}</div>` : ""}
        ${j.summary ? `<p class="muted small">${esc(j.summary)}…</p>` : ""}
      </details>
      <div class="foot">
        <a class="btn primary" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Apply ↗</a>
        <span class="muted small">${j.posted_at ? `Posted ${ago(j.posted_at)}` : ""} · via <a href="${esc(SOURCES.find((s) => s.id === j.source)?.home)}" target="_blank" rel="noopener">${esc(srcName)}</a></span>
      </div>
    </div>
  </article>`;
}

function render() {
  const list = filtered();
  const rec = $("#rec").checked;
  $("#reccount").textContent = jobs.filter(isRecommended).length;
  $("#summary").textContent = `${list.length} of ${jobs.length} relevant jobs` + (rec ? " · recommended = match ≥ 65%, mobile-focused role, right seniority and experience" : "");
  $("#list").innerHTML = list.length
    ? list.slice(0, shown).map(card).join("") + (list.length > shown ? `<button id="more" class="btn">Show more (${list.length - shown} left)</button>` : "")
    : `<div class="empty">${rec ? "No strong matches right now. Untick <b>Recommended for me</b> or lower the minimum match." : "No jobs match these filters. Try a lower minimum match or a longer date range."}</div>`;
  $("#more")?.addEventListener("click", () => { shown += PAGE; render(); });
}

function renderSkills() {
  const counts = {};
  jobs.forEach((j) => j.skills.forEach((s) => (counts[s] = (counts[s] || 0) + 1)));
  const mine = new Set(profile.skills.map((s) => s.name));
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  const max = top[0]?.[1] || 1;
  $("#skills").innerHTML = top.length
    ? top.map(([s, n]) => `<li><span>${esc(s)} ${mine.has(s) ? '<em class="have">✓</em>' : '<em class="gap">learn</em>'}</span><i><b style="width:${(n / max) * 100}%"></b></i><small>${Math.round((n / jobs.length) * 100)}%</small></li>`).join("")
    : "<li class='muted'>No data</li>";
}

["#q", "#mode", "#min", "#days", "#source", "#sort", "#mnc", "#rec"].forEach((id) => $(id).addEventListener("input", () => { shown = PAGE; render(); }));
$("#min").addEventListener("input", () => ($("#minv").textContent = `${$("#min").value}%`));
$("#refresh").addEventListener("click", load);
$("#source").innerHTML = '<option value="">All sources</option>' + SOURCES.map((s) => `<option value="${s.id}">${s.name}</option>`).join("");
load();
