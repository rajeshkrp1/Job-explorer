// ✏️  YOUR PROFILE — edit this file on GitHub to change how jobs are scored.
// Levels: "beginner" | "intermediate" | "advanced" | "expert"

export const PROFILE = {
  years: 9,                    // total experience
  seniority: "senior",         // junior | mid | senior | lead

  // Target roles for each category (a title matching one of these scores 100% on "role").
  roles: {
    android: ["Senior Android Developer", "Android Technical Lead", "Senior Android Engineer", "Android Lead", "Mobile Application Architect", "Senior Software Engineer - Mobile"],
    "react-native": ["Senior React Native Developer", "React Native Lead Developer", "Senior React Native Engineer", "Mobile Engineering Lead", "Mobile Solutions Architect", "Senior Mobile Engineer"],
    "react-js": ["Senior React Developer", "Senior React JS Developer", "Senior Frontend Engineer", "Senior Front End Developer", "Frontend Lead", "Senior UI Engineer"],
  },

  locations: ["India", "Bengaluru", "Bangalore", "Hyderabad", "Pune", "Chennai", "Asia", "Worldwide", "Anywhere"],
  modes: ["remote", "hybrid"],  // remote | hybrid | onsite

  skills: {
    // Native Android
    "Android": "expert", "Kotlin": "advanced", "Java": "advanced", "Android Jetpack": "advanced",
    "Room / SQLite": "advanced", "MVVM": "advanced", "Firebase": "advanced", "Gradle": "advanced",
    "Android Studio": "expert", "REST APIs": "expert",
    // React Native
    "React Native": "advanced", "JavaScript": "advanced", "TypeScript": "intermediate", "React Hooks": "advanced",
    "Redux": "advanced", "React Navigation": "advanced", "React Native Web": "intermediate",
    // React (web) — first guess, adjust to your real level
    "React": "intermediate",
    // Build & DevOps
    "Node.js": "intermediate", "Azure DevOps": "advanced", "CI/CD": "advanced", "Git": "expert", "Release Management": "advanced",
    // Auth
    "MSAL / Entra ID": "advanced", "OAuth 2.0": "advanced", "SSO": "advanced",
    // Other
    "Performance Optimization": "advanced", "Third-party SDK Integration": "advanced",
    "Mobile Architecture": "intermediate", "Technical Leadership": "intermediate",
  },
};
