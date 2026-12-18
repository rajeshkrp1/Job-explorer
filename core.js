// Shared logic for the browser app and the GitHub Action fetch script.
// Plain JavaScript ES module — no build step, no dependencies.

// ── Skill taxonomy ───────────────────────────────────────────────────
export const SKILLS = [
  // Mobile — cross platform
  { name: "React Native", category: "React Native", aliases: ["react native", "react-native", "rn developer"], related: ["React", "Expo"] },
  { name: "Expo", category: "React Native", aliases: ["expo", "eas build"], related: ["React Native"] },
  { name: "React Native New Architecture", category: "React Native", aliases: ["new architecture", "fabric", "turbomodules", "turbo modules", "jsi"], related: ["React Native"] },
  { name: "React Native Web", category: "React Native", aliases: ["react native web", "react-native-web"], related: ["React Native", "React"] },
  { name: "React Navigation", category: "React Native", aliases: ["react navigation", "react-navigation"], related: ["React Native"] },
  { name: "Flutter", category: "Cross-platform", aliases: ["flutter"], related: ["Dart"] },
  { name: "Dart", category: "Cross-platform", aliases: ["dart"], related: ["Flutter"] },
  { name: "Kotlin Multiplatform", category: "Cross-platform", aliases: ["kotlin multiplatform", "kmp", "kmm", "compose multiplatform"], related: ["Kotlin"] },

  // Web / JS
  { name: "React", category: "Web", aliases: ["react", "react.js", "reactjs"], related: ["React Native"] },
  { name: "React Hooks", category: "React Native", aliases: ["react hooks"], related: ["React", "React Native"] },
  { name: "JavaScript", category: "Languages", aliases: ["javascript", "es6", "ecmascript"], related: ["TypeScript"] },
  { name: "TypeScript", category: "Languages", aliases: ["typescript"], related: ["JavaScript"] },
  { name: "Redux", category: "State management", aliases: ["redux", "redux toolkit", "rtk query", "redux-saga"], related: ["Zustand", "MobX"] },
  { name: "Zustand", category: "State management", aliases: ["zustand"], related: ["Redux"] },
  { name: "MobX", category: "State management", aliases: ["mobx"], related: ["Redux"] },
  { name: "Next.js", category: "Web", aliases: ["next.js", "nextjs"], related: ["React"] },
  { name: "GraphQL", category: "APIs", aliases: ["graphql", "apollo"], related: ["REST APIs"] },

  // Android
  { name: "Android", category: "Native Android", aliases: ["android", "android sdk", "android development"], related: ["Kotlin", "Java"] },
  { name: "Kotlin", category: "Native Android", aliases: ["kotlin"], related: ["Java", "Android"] },
  { name: "Java", category: "Languages", aliases: ["java"], related: ["Kotlin"] },
  { name: "Jetpack Compose", category: "Native Android", aliases: ["jetpack compose", "compose ui", "android compose"], related: ["Kotlin", "Android"] },
  { name: "Kotlin Coroutines", category: "Native Android", aliases: ["coroutines", "kotlin flow", "stateflow"], related: ["Kotlin", "RxJava"] },
  { name: "RxJava", category: "Native Android", aliases: ["rxjava", "rxkotlin"], related: ["Kotlin Coroutines"] },
  { name: "Android Jetpack", category: "Native Android", aliases: ["android jetpack", "jetpack", "viewmodel", "livedata", "workmanager", "navigation component"], related: ["Android"] },
  { name: "Room / SQLite", category: "Native Android", aliases: ["room database", "room persistence", "sqlite"], related: ["Android"] },
  { name: "Dagger / Hilt", category: "Native Android", aliases: ["dagger", "hilt", "koin", "dependency injection"], related: ["Android"] },
  { name: "MVVM", category: "Architecture", aliases: ["mvvm", "mvi", "mvp"], related: ["Clean Architecture"] },
  { name: "Clean Architecture", category: "Architecture", aliases: ["clean architecture", "solid principles", "design patterns"], related: ["MVVM"] },
  { name: "Gradle", category: "Build & DevOps", aliases: ["gradle", "gradle kotlin dsl"], related: ["Android"] },
  { name: "Android Studio", category: "Native Android", aliases: ["android studio"], related: ["Android"] },

  // iOS
  { name: "iOS", category: "iOS", aliases: ["ios", "ios development", "xcode", "cocoapods"], related: ["Swift"] },
  { name: "Swift", category: "iOS", aliases: ["swift", "swiftui"], related: ["iOS"] },
  { name: "Objective-C", category: "iOS", aliases: ["objective-c", "objective c"], related: ["iOS"] },

  // Backend / APIs
  { name: "REST APIs", category: "APIs", aliases: ["rest api", "rest apis", "restful", "rest services"], related: ["GraphQL"] },
  { name: "Node.js", category: "Backend", aliases: ["node.js", "nodejs", "node js", "express.js", "nestjs"], related: ["JavaScript"] },
  { name: ".NET", category: "Backend", aliases: [".net", "dotnet", "asp.net", "c#"], related: [] },
  { name: "Firebase", category: "Backend", aliases: ["firebase", "crashlytics", "fcm", "firebase cloud messaging"], related: [] },
  { name: "WebSockets", category: "APIs", aliases: ["websocket", "websockets", "socket.io"], related: ["REST APIs"] },

  // Cloud / DevOps
  { name: "Azure", category: "Cloud", aliases: ["azure", "microsoft azure"], related: ["Azure DevOps"] },
  { name: "AWS", category: "Cloud", aliases: ["aws", "amazon web services", "amplify"], related: [] },
  { name: "GCP", category: "Cloud", aliases: ["gcp", "google cloud"], related: [] },
  { name: "Azure DevOps", category: "Build & DevOps", aliases: ["azure devops", "azure pipelines"], related: ["CI/CD"] },
  { name: "CI/CD", category: "Build & DevOps", aliases: ["ci/cd", "ci cd", "continuous integration", "continuous delivery", "github actions", "jenkins", "bitrise", "fastlane", "circleci"], related: ["Azure DevOps"] },
  { name: "Git", category: "Build & DevOps", aliases: ["git", "github", "gitlab", "bitbucket"], related: [] },
  { name: "Docker", category: "Build & DevOps", aliases: ["docker", "kubernetes", "containers"], related: [] },
  { name: "Release Management", category: "Build & DevOps", aliases: ["release management", "play store", "google play console", "app store connect", "app store", "code push", "codepush"], related: ["CI/CD"] },

  // Auth / security
  { name: "OAuth 2.0", category: "Auth & Security", aliases: ["oauth", "oauth2", "oauth 2.0", "openid connect", "oidc"], related: ["SSO"] },
  { name: "MSAL / Entra ID", category: "Auth & Security", aliases: ["msal", "entra id", "azure ad", "azure active directory", "microsoft entra"], related: ["OAuth 2.0", "SSO"] },
  { name: "SSO", category: "Auth & Security", aliases: ["sso", "single sign-on", "single sign on", "saml"], related: ["OAuth 2.0"] },
  { name: "Mobile Security", category: "Auth & Security", aliases: ["mobile security", "owasp", "masvs", "ssl pinning", "certificate pinning", "secure storage", "keychain", "keystore", "encryption"], related: [] },

  // Quality
  { name: "Automated Testing", category: "Quality", aliases: ["jest", "unit testing", "unit tests", "automated testing", "test automation", "tdd", "junit", "espresso", "mockk", "react testing library"], related: [] },
  { name: "E2E Testing", category: "Quality", aliases: ["detox", "appium", "maestro", "e2e testing", "end-to-end testing"], related: ["Automated Testing"] },
  { name: "Performance Optimization", category: "Quality", aliases: ["performance optimization", "performance tuning", "app performance", "profiling", "hermes", "memory leaks"], related: [] },
  { name: "Accessibility", category: "Quality", aliases: ["accessibility", "a11y", "wcag"], related: [] },

  // AI
  { name: "LLM Integration", category: "AI", aliases: ["llm", "llms", "openai", "gpt", "generative ai", "genai", "gen ai", "langchain", "rag", "prompt engineering"], related: [] },
  { name: "On-device ML", category: "AI", aliases: ["tensorflow lite", "tflite", "ml kit", "mlkit", "core ml", "coreml", "on-device ml", "mediapipe", "onnx"], related: [] },

  // Architecture / leadership
  { name: "Mobile Architecture", category: "Architecture", aliases: ["mobile architecture", "app architecture", "system design", "modularization", "micro frontends", "monorepo", "design system"], related: ["Clean Architecture"] },
  { name: "Technical Leadership", category: "Leadership", aliases: ["tech lead", "technical leadership", "mentoring", "mentorship", "code review", "code reviews", "lead a team", "leading a team"], related: [] },
  { name: "Agile / Scrum", category: "Leadership", aliases: ["agile", "scrum", "kanban", "jira"], related: [] },
  { name: "Third-party SDK Integration", category: "Integration", aliases: ["third-party sdk", "third party sdk", "sdk integration", "native modules", "native module", "bridging"], related: [] },
];
const BY_NAME = new Map(SKILLS.map((s) => [s.name.toLowerCase(), s]));

export function findSkill(input) {
  const q = String(input || "").trim().toLowerCase();
  if (!q) return undefined;
  return BY_NAME.get(q) ?? SKILLS.find((s) => s.aliases.includes(q));
}

export function canonicalSkill(input) {
  return findSkill(input)?.name ?? String(input).trim().replace(/\s+/g, " ");
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const PATTERNS = SKILLS.flatMap((s) =>
  [s.name.toLowerCase(), ...s.aliases].map((alias) => ({ name: s.name, src: `(?<![a-z0-9])${esc(alias)}(?![a-z0-9])` })),
).sort((a, b) => b.src.length - a.src.length);

/** Canonical skills mentioned in text. Longer matches mask shorter ones ("react native" ≠ "react"). */
export function extractSkills(text) {
  if (!text) return [];
  let hay = ` ${String(text).toLowerCase()} `;
  const found = new Set();
  for (const { name, src } of PATTERNS) {
    const re = new RegExp(src, "gi");
    if (re.test(hay)) {
      found.add(name);
      hay = hay.replace(new RegExp(src, "gi"), (x) => " ".repeat(x.length));
    }
  }
  return [...found].sort();
}

// ── Text helpers ─────────────────────────────────────────────────────
export function stripHtml(html) {
  return String(html || "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/p>|<\/li>|<\/h\d>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();
}

export function extractExperience(text) {
  const t = String(text || "").toLowerCase();
  const range = t.match(/(\d{1,2})\s*(?:\+\s*)?(?:-|–|to)\s*(\d{1,2})\s*\+?\s*(?:years|yrs)/);
  if (range) {
    const a = +range[1], b = +range[2];
    if (a <= b && b <= 40) return { min: a, max: b };
  }
  const one = t.match(/(\d{1,2})\s*\+?\s*(?:years|yrs)(?:'|’)?\s*(?:of\s*)?(?:\w+\s){0,4}?(?:experience|exp\b)/);
  if (one && +one[1] <= 40) return { min: +one[1], max: null };
  return { min: null, max: null };
}

export function detectWorkMode(...parts) {
  const t = parts.filter(Boolean).join(" ").toLowerCase();
  if (/\bhybrid\b/.test(t)) return "hybrid";
  if (/\b(fully remote|remote[- ]first|100% remote|work from home|wfh|remote)\b/.test(t)) return "remote";
  if (/\b(on-?site|in[- ]office|work from office|wfo)\b/.test(t)) return "onsite";
  return "unknown";
}

export function detectSeniority(title) {
  const t = String(title || "").toLowerCase();
  if (/\bintern(ship)?\b|\btrainee\b|\bgraduate\b/.test(t)) return "intern";
  if (/\b(junior|jr\.?|entry[- ]level|associate)\b/.test(t)) return "junior";
  if (/\b(engineering manager|manager|head of|director|vp)\b/.test(t)) return "manager";
  if (/\barchitect\b/.test(t)) return "architect";
  if (/\bprincipal\b/.test(t)) return "principal";
  if (/\bstaff\b/.test(t)) return "staff";
  if (/\b(lead|tech lead|team lead)\b/.test(t)) return "lead";
  if (/\b(senior|sr\.?|sde\s*(ii|iii|2|3)|engineer\s*(ii|iii|iv))\b/.test(t)) return "senior";
  if (/\b(mid|intermediate)\b/.test(t)) return "mid";
  return "unknown";
}

export function normalizeCompany(name) {
  return String(name || "").toLowerCase().replace(/&/g, " and ").replace(/[.,()]/g, " ")
    .replace(/\b(inc|llc|ltd|limited|pvt|private|corp|corporation|gmbh|plc|co)\b/g, " ").replace(/\s+/g, " ").trim();
}

export function normalizeTitle(title) {
  return String(title || "").toLowerCase().replace(/\bsr\.?(?=\s|$)/g, "senior").replace(/\bjr\.?(?=\s|$)/g, "junior")
    .replace(/\breact[- ]native\b/g, "react native").replace(/\(.*?\)/g, " ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
}

function normalizeLocation(loc) {
  const t = String(loc || "").toLowerCase();
  if (!t || /remote|anywhere|worldwide/.test(t)) return "remote";
  return t.split(/[,/|-]/)[0].replace(/[^a-z ]/g, "").trim() || "unknown";
}

export const dedupeKey = (title, company, location) => `${normalizeTitle(title)}|${normalizeCompany(company)}|${normalizeLocation(location)}`;

// ── Relevance filter (mobile engineering roles) ──────────────────────
const TITLE_TERMS = ["react native", "react-native", "android", "mobile", "kotlin", "flutter", "ios", "cross-platform", "cross platform", "kmp", "multiplatform", "app developer"];
const ENG = /\b(engineer|engineering|developer|architect|lead|sde|programmer)\b/i;
const NON_ENG = /\b(marketing|sales|account|recruit\w*|designer|support|product manager|growth|seo|content)\b/i;
const BODY = /\b(react native|react-native|android sdk|jetpack compose|kotlin multiplatform|flutter)\b/i;

export function isRelevantJob(title, description) {
  const t = String(title || "").toLowerCase();
  if (NON_ENG.test(t)) return false;
  if (TITLE_TERMS.some((k) => t.includes(k))) return ENG.test(t) || t.includes("react native");
  return ENG.test(t) && /\b(software|frontend|front-end|full[- ]?stack)\b/i.test(t) && BODY.test(description || "");
}

// ── Match score (transparent) ────────────────────────────────────────
// overall = 45% skills + 20% experience + 20% role + 10% location + 5% seniority
export const PROFICIENCY = { expert: 1, advanced: 0.9, intermediate: 0.7, beginner: 0.4 };
const CORE_ROLE = ["react native", "android", "mobile", "kotlin", "flutter", "ios", "cross platform", "kmp", "kotlin multiplatform"];
const ADJ_ROLE = ["frontend", "front end", "react", "javascript", "typescript", "full stack", "fullstack", "app developer", "software engineer"];
const SENIORITY_FIT = {
  senior: { senior: 100, lead: 100, architect: 85, staff: 85, principal: 70, manager: 60, mid: 65, unknown: 75, junior: 15, intern: 0 },
  lead: { lead: 100, senior: 90, architect: 100, staff: 100, principal: 85, manager: 80, mid: 50, unknown: 75, junior: 10, intern: 0 },
  mid: { mid: 100, senior: 80, unknown: 80, lead: 50, junior: 60, architect: 30, staff: 40, principal: 20, manager: 20, intern: 10 },
  junior: { junior: 100, mid: 70, unknown: 70, intern: 70, senior: 30, lead: 10, architect: 5, staff: 10, principal: 5, manager: 5 },
};

export function computeMatch(job, profile) {
  const mine = new Map(profile.skills.map((s) => [s.name.toLowerCase(), s]));
  const jobSkills = job.skills ?? [];
  const matched = [], missing = [], partial = [];
  let skill = 50;
  if (jobSkills.length) {
    let credit = 0;
    for (const s of jobSkills) {
      const own = mine.get(s.toLowerCase());
      if (own) { credit += PROFICIENCY[own.level] ?? 0.7; matched.push(s); continue; }
      const rel = (findSkill(s)?.related ?? []).find((r) => mine.has(r.toLowerCase()));
      if (rel) { credit += 0.4; partial.push(s); }
      missing.push(s);
    }
    skill = Math.round((credit / jobSkills.length) * 100);
  }

  const yrs = Number(profile.years) || 0;
  let experience = 70, expNote = "Experience requirement not stated";
  if (job.experience_min != null && yrs < job.experience_min) {
    const gap = job.experience_min - yrs;
    experience = gap <= 1 ? 70 : gap <= 2 ? 45 : 15;
    expNote = `Asks for ${job.experience_min}+ years; you have ${yrs}`;
  } else if (job.experience_max != null && yrs > job.experience_max + 3) {
    experience = 65; expNote = `Range is ${job.experience_min ?? 0}–${job.experience_max} years; you may be over-qualified`;
  } else if (job.experience_min != null || job.experience_max != null) {
    experience = 100; expNote = `Your ${yrs} years fits the requirement`;
  }

  const t = normalizeTitle(job.title);
  const targets = (profile.roles || []).map(normalizeTitle).filter(Boolean);
  let role = 15, roleNote = "Role is outside your mobile focus";
  const core = profile.coreTerms ?? CORE_ROLE, adj = profile.adjTerms ?? ADJ_ROLE;
  if (targets.some((r) => t.includes(r) || r.includes(t))) { role = 100; roleNote = "Title matches one of your target roles"; }
  else if (core.some((k) => t.includes(k))) { role = 85; roleNote = `Core ${profile.categoryLabel ?? "mobile"} role`; }
  else if (adj.some((k) => t.includes(k))) { role = 45; roleNote = "Adjacent role"; }

  const loc = String(job.location || "").toLowerCase();
  const modes = profile.modes || [];
  let location = 25, locNote = `${job.location} is outside your preferred locations`;
  if (job.work_mode === "remote" && modes.includes("remote")) {
    location = /usa only|us only|eu only|europe only|uk only/.test(loc) ? 55 : 100; locNote = "Remote role";
  } else if ((profile.locations || []).some((p) => p && loc.includes(p.toLowerCase()))) {
    location = job.work_mode === "unknown" || modes.includes(job.work_mode) ? 100 : 75; locNote = `In ${job.location}`;
  } else if (!loc) { location = 50; locNote = "Location not stated"; }

  const level = detectSeniority(job.title);
  const seniority = (SENIORITY_FIT[profile.seniority] ?? SENIORITY_FIT.senior)[level] ?? 70;

  const overall = Math.round(skill * 0.45 + experience * 0.2 + role * 0.2 + location * 0.1 + seniority * 0.05);
  const reasons = [
    jobSkills.length ? `You have ${matched.length} of ${jobSkills.length} skills listed${matched.length ? ` (${matched.slice(0, 5).join(", ")})` : ""}` : "No recognizable skills in the posting — skills scored neutral (50)",
    ...(partial.length ? [`Related experience counts partly toward: ${partial.slice(0, 3).join(", ")}`] : []),
    roleNote, expNote, locNote,
    ...(level !== "unknown" ? [`Seniority: ${level}`] : []),
  ];
  return { overall: Math.max(0, Math.min(100, overall)), skill, experience, role, location, seniority, matched, missing, reasons };
}

// Target MNCs (to watch — not a claim that they're hiring).
export const MNCS = [
  ["Google", "https://www.google.com/about/careers/applications/jobs/results", ["google", "alphabet"]],
  ["Microsoft", "https://jobs.careers.microsoft.com/global/en/search", ["microsoft"]],
  ["Amazon", "https://www.amazon.jobs/en/", ["amazon", "aws", "amazon web services"]],
  ["Adobe", "https://careers.adobe.com/us/en", ["adobe"]],
  ["IBM", "https://www.ibm.com/careers/search", ["ibm"]],
  ["Oracle", "https://careers.oracle.com/", ["oracle"]],
  ["SAP", "https://jobs.sap.com/", ["sap", "sap labs", "sap se"]],
  ["Accenture", "https://www.accenture.com/in-en/careers/jobsearch", ["accenture"]],
  ["Deloitte", "https://www2.deloitte.com/in/en/careers/careers.html", ["deloitte"]],
  ["Capgemini", "https://www.capgemini.com/in-en/careers/join-capgemini/job-search/", ["capgemini"]],
  ["Cognizant", "https://careers.cognizant.com/global-en/jobs/", ["cognizant"]],
  ["Infosys", "https://career.infosys.com/joblist", ["infosys"]],
  ["TCS", "https://ibegin.tcs.com/iBegin/jobs/search", ["tcs", "tata consultancy services"]],
  ["Wipro", "https://careers.wipro.com/", ["wipro"]],
  ["HCLTech", "https://www.hcltech.com/careers", ["hcltech", "hcl technologies", "hcl"]],
  ["LTIMindtree", "https://www.ltimindtree.com/careers/", ["ltimindtree", "lti mindtree"]],
  ["Tech Mahindra", "https://careers.techmahindra.com/", ["tech mahindra"]],
  ["JPMorgan Chase", "https://careers.jpmorgan.com/", ["jpmorgan chase", "jpmorgan", "jp morgan"]],
  ["Goldman Sachs", "https://www.goldmansachs.com/careers/", ["goldman sachs"]],
  ["Walmart Global Tech", "https://careers.walmart.com/", ["walmart global tech", "walmart"]],
  ["Samsung", "https://www.samsung.com/in/about-us/careers/", ["samsung", "samsung electronics"]],
  ["Qualcomm", "https://careers.qualcomm.com/", ["qualcomm"]],
  ["PayPal", "https://careers.pypl.com/", ["paypal"]],
  ["PhonePe", "https://www.phonepe.com/careers/", ["phonepe"]],
  ["Flipkart", "https://www.flipkartcareers.com/", ["flipkart"]],
  ["Uber", "https://www.uber.com/us/en/careers/list/", ["uber"]],
  ["Salesforce", "https://careers.salesforce.com/", ["salesforce"]],
  ["Nokia", "https://www.nokia.com/about-us/careers/", ["nokia"]],
  ["Ericsson", "https://www.ericsson.com/en/careers", ["ericsson"]],
].map(([name, careers, aliases]) => ({ name, careers, aliases }));

export function mncFor(company) {
  const n = normalizeCompany(company);
  if (!n) return undefined;
  return MNCS.find((m) => m.aliases.some((a) => n === a || n.startsWith(a + " ")));
}

// ── Categories (Android / React Native / React JS) ───────────────────
const REACT_WEB = /\breact(?:\.js|js)?\b(?![- ]?native)/;
export const isEngTitle = (title) => ENG.test(title) && !NON_ENG.test(title);

export const CATEGORIES = {
  android: {
    label: "Android",
    queries: ["android", "kotlin"],
    coreTerms: ["android", "kotlin", "mobile"],
    adjTerms: ["react native", "flutter", "ios", "software engineer", "app developer"],
    test(t, b) {
      if (/react[- ]?native|flutter/.test(t)) return false;
      return /\b(android|kotlin)\b/.test(t) || (/\b(mobile|app|software)\b/.test(t) && /\b(android sdk|jetpack compose|kotlin)\b/.test(b));
    },
  },
  "react-native": {
    label: "React Native",
    queries: ["react native", "mobile developer"],
    coreTerms: ["react native", "mobile", "cross platform"],
    adjTerms: ["android", "ios", "react", "frontend", "software engineer"],
    test(t, b) {
      return /react[- ]?native/.test(t) || (/\b(mobile|app|software|full[- ]?stack|frontend|front[- ]end)\b/.test(t) && /react[- ]?native/.test(b));
    },
  },
  "react-js": {
    label: "React JS",
    queries: ["react", "frontend"],
    coreTerms: ["react", "frontend", "front end", "front-end", "ui engineer"],
    adjTerms: ["full stack", "fullstack", "javascript", "typescript", "web", "software engineer"],
    test(t, b) {
      if (/react[- ]?native|\b(android|ios|mobile)\b/.test(t)) return false;
      return REACT_WEB.test(t) || (/\b(front[- ]?end|ui engineer|web developer|web engineer|full[- ]?stack|software)\b/.test(t) && REACT_WEB.test(b));
    },
  },
};

export function inCategory(job, cat) {
  const c = CATEGORIES[cat];
  const t = String(job.title || "").toLowerCase();
  return Boolean(c) && isEngTitle(t) && c.test(t, job.body || "");
}
