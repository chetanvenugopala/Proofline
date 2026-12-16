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
const skillVocabulary = ["javascript", "typescript", "react", "next.js", "node.js", "python", "java", "c++", "html", "css", "tailwind", "sql", "firebase", "git", "github", "rest", "api", "aws", "docker", "figma", "machine learning", "data structures", "communication", "leadership"];

export function matchJobDescription(resume: string, job: string): JobMatch {
  const source = `${resume}\n${job}`.toLowerCase();
  const detected = skillVocabulary.filter((skill) => new RegExp(`(^|[^a-z0-9+#])${skill.replace(/[.+]/g, "\\$&")}(?=$|[^a-z0-9])`, "i").test(job));
  const resumeLower = resume.toLowerCase();
  const matched = detected.filter((skill) => resumeLower.includes(skill));
  const missing = detected.filter((skill) => !matched.includes(skill));
  const score = detected.length ? Math.round((matched.length / detected.length) * 100) : 0;
  return { score, matched, missing, detected };
}
