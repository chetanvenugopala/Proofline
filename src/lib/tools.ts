export type GithubResult = {
  username: string;
  name: string;
  bio: string;
  avatarUrl: string;
  publicRepos: number;
  followers: number;
  topRepositories: { name: string; description: string; language: string; stars: number; url: string }[];
  fetchedAt: number;
};

const GITHUB_CACHE_PREFIX = "proofline-github-";
const GITHUB_CACHE_TTL = 15 * 60 * 1000;

export async function fetchGithubProfile(username: string): Promise<GithubResult> {
  const normalized = username.trim().replace(/^@/, "").replace(/.*github\.com\//i, "").replace(/\/$/, "");
  if (!/^[a-z\d-]{1,39}$/i.test(normalized)) throw new Error("Enter a valid GitHub username or profile URL.");
  const cacheKey = `${GITHUB_CACHE_PREFIX}${normalized.toLowerCase()}`;
  const cached = localStorage.getItem(cacheKey);
  if (cached) {
    try {
      const parsed = JSON.parse(cached) as GithubResult;
      if (Date.now() - parsed.fetchedAt < GITHUB_CACHE_TTL) return parsed;
    } catch { localStorage.removeItem(cacheKey); }
  }
  const response = await fetch(`https://api.github.com/users/${encodeURIComponent(normalized)}`);
  if (response.status === 403 || response.status === 429) throw new Error("GitHub rate limit reached. Try again later or use a different network.");
  if (response.status === 404) throw new Error("That GitHub profile was not found.");
  if (!response.ok) throw new Error("GitHub could not be reached. Check your connection and try again.");
  const profile = await response.json() as { login: string; name: string | null; bio: string | null; avatar_url: string; public_repos: number; followers: number };
  const reposResponse = await fetch(`https://api.github.com/users/${encodeURIComponent(normalized)}/repos?sort=stars&direction=desc&per_page=5`);
  if (!reposResponse.ok) throw new Error("GitHub profile loaded, but repositories could not be read.");
  const repos = await reposResponse.json() as { name: string; description: string | null; language: string | null; stargazers_count: number; html_url: string }[];
  const result: GithubResult = { username: profile.login, name: profile.name || profile.login, bio: profile.bio || "", avatarUrl: profile.avatar_url, publicRepos: profile.public_repos, followers: profile.followers, topRepositories: repos.map((repo) => ({ name: repo.name, description: repo.description || "No description", language: repo.language || "Not specified", stars: repo.stargazers_count, url: repo.html_url })), fetchedAt: Date.now() };
  localStorage.setItem(cacheKey, JSON.stringify(result));
  return result;
}

export type JobMatch = { score: number; matched: string[]; missing: string[]; detected: string[] };
export const MAX_RESUME_CHARS = 100_000;
export const MAX_JOB_CHARS = 50_000;
const skillVocabulary = ["javascript", "typescript", "react", "next.js", "node.js", "python", "java", "c++", "html", "css", "tailwind", "sql", "firebase", "git", "github", "rest", "api", "aws", "docker", "figma", "machine learning", "data structures", "communication", "leadership"];

export function matchJobDescription(resume: string, job: string): JobMatch {
  if (resume.length > MAX_RESUME_CHARS || job.length > MAX_JOB_CHARS) throw new Error("The resume or job description is too large. Please keep the resume under 100,000 characters and the job description under 50,000 characters.");
  const detected = skillVocabulary.filter((skill) => new RegExp(`(^|[^a-z0-9+#])${skill.replace(/[.+]/g, "\\$&")}(?=$|[^a-z0-9])`, "i").test(job));
  const resumeLower = resume.toLowerCase();
  const matched = detected.filter((skill) => new RegExp(`(^|[^a-z0-9+#])${skill.replace(/[.+]/g, "\\$&")}(?=$|[^a-z0-9])`, "i").test(resumeLower));
  const missing = detected.filter((skill) => !matched.includes(skill));
  const score = detected.length ? Math.round((matched.length / detected.length) * 100) : 0;
  return { score, matched, missing, detected };
}

export function compareResumeVersions(previous: string, current: string) {
  const oldWords = new Set(previous.toLowerCase().split(/\s+/).filter(Boolean));
  const newWords = new Set(current.toLowerCase().split(/\s+/).filter(Boolean));
  return { added: [...newWords].filter((word) => !oldWords.has(word)), removed: [...oldWords].filter((word) => !newWords.has(word)), previousWords: oldWords.size, currentWords: newWords.size };
}

export async function askGemini(prompt: string, ownKey?: string) {
  if (!prompt.trim() || prompt.length > MAX_RESUME_CHARS) throw new Error("The AI prompt is empty or too large.");
  const controller = new AbortController(); const timeout = window.setTimeout(() => controller.abort(), 20_000);
  if (ownKey?.trim()) {
    try { const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent", { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": ownKey.trim() }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }), signal: controller.signal }); if (!response.ok) throw new Error("Gemini rejected the supplied key or request."); const data = await response.json() as { candidates?: { content?: { parts?: { text?: string }[] } }[] }; return data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "No response returned."; } finally { window.clearTimeout(timeout); }
  }
  try { const response = await fetch("/api/gemini", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt }), signal: controller.signal }); if (!response.ok) { const data = await response.json().catch(() => ({})) as { error?: string }; throw new Error(data.error || "The server-side Gemini feature is unavailable."); } const data = await response.json() as { text?: string }; return data.text || "No response returned."; } finally { window.clearTimeout(timeout); }
}
