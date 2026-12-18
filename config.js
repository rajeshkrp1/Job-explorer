// ✏️  YOUR PROFILE — edit this file on GitHub to change how jobs are scored.
// Levels: "beginner" | "intermediate" | "advanced" | "expert"
// Skill names should match the list in core.js (aliases like "reactjs" or "Azure AD" also work).

export const PROFILE = {
  years: 9,                    // total experience
  seniority: "senior",         // junior | mid | senior | lead

  roles: [
    "Senior React Native Developer", "React Native Lead Developer", "Senior Android Developer",
    "Android Technical Lead", "Mobile Application Developer", "Mobile Application Architect",
    "Mobile Engineering Lead", "Senior Software Engineer - Mobile", "Mobile Solutions Architect",
    "Engineering Manager - Mobile",
  ],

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
    // Build & DevOps
    "Node.js": "intermediate", "Azure DevOps": "advanced", "CI/CD": "advanced", "Git": "expert", "Release Management": "advanced",
    // Auth
    "MSAL / Entra ID": "advanced", "OAuth 2.0": "advanced", "SSO": "advanced",
    // Other
    "Performance Optimization": "advanced", "Third-party SDK Integration": "advanced",
    "Mobile Architecture": "intermediate", "Technical Leadership": "intermediate",
  },
};
