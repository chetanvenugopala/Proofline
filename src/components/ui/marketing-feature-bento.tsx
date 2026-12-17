import { ChangeEvent, DragEvent, lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { GlobalWorkerOptions, getDocument } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { BouncyCardsFeatures } from "@/components/ui/bounce-card-features";
const CvStudio = lazy(() => import("@/components/ui/cv-studio").then((module) => ({ default: module.CvStudio })));
import { askGemini, compareResumeVersions, fetchGithubProfile, matchJobDescription, type GithubResult, type JobMatch } from "@/lib/tools";
import { deleteLocalData, exportLocalData } from "@/lib/local-data";

GlobalWorkerOptions.workerSrc = pdfWorker;

export const MARKETING_BENTO_SAMPLE = {};

function ToolShell({ title, description, onBack, children }: { title: string; description: string; onBack: () => void; children: ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem("proofline-theme") !== "light"); useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("proofline-theme", dark ? "dark" : "light"); }, [dark]);
  return <main className={`${dark ? "bg-[#101010] text-[#f1f1f1]" : "bg-[#fafafa] text-[#171717]"} min-h-screen px-5 py-8 md:px-10`}><div className="mx-auto max-w-6xl"><header className={`flex items-center justify-between border-b pb-4 ${dark ? "border-white/10" : "border-black/10"}`}><button type="button" onClick={onBack} className="font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/50">Proofline</button><button type="button" onClick={() => setDark((value) => !value)} className="rounded-lg border border-orange-500 px-3 py-2 text-xs text-orange-500">{dark ? "Light mode" : "Dark mode"}</button></header><section className="py-10"><h1 className="text-4xl font-medium tracking-tight md:text-5xl">{title}</h1><p className={`${dark ? "text-white/60" : "text-black/60"} mt-3 max-w-2xl`}>{description}</p></section>{children}</div></main>;
}

function GithubAnalyzer({ onBack }: { onBack: () => void }) {
  const [username, setUsername] = useState(""); const [result, setResult] = useState<GithubResult | null>(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const run = async () => { setBusy(true); setError(""); try { setResult(await fetchGithubProfile(username)); } catch (e) { setError(e instanceof Error ? e.message : "Could not read that profile."); } finally { setBusy(false); } };
  return <ToolShell title="GitHub Analyzer" description="Review public profile and repository signals. Results are cached in this browser for 15 minutes and never require a token." onBack={onBack}><section className="rounded-3xl border border-white/10 bg-[#171717] p-6"><div className="flex gap-3"><input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="github.com/username" aria-label="GitHub username" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#121212] px-4 py-3 outline-none focus:border-orange-500" /><button type="button" onClick={() => void run()} disabled={busy || !username.trim()} className="rounded-xl bg-orange-600 px-5 py-3 font-medium disabled:opacity-50">{busy ? "Reading…" : "Analyze"}</button></div>{error && <p role="alert" className="mt-4 text-sm text-red-300">{error}</p>}{result && <div className="mt-7 space-y-6"><div className="flex items-center gap-4"><img src={result.avatarUrl} alt="" className="h-14 w-14 rounded-full" /><div><h2 className="text-xl font-semibold">{result.name}</h2><p className="text-sm text-white/50">@{result.username} · {result.publicRepos} public repositories · {result.followers} followers</p></div></div>{result.bio && <p className="text-white/70">{result.bio}</p>}<div><h2 className="mb-3 font-semibold">Top repositories</h2><div className="grid gap-3 md:grid-cols-2">{result.topRepositories.map((repo) => <a key={repo.url} href={repo.url} target="_blank" rel="noreferrer" className="rounded-xl border border-white/10 p-4 transition-colors hover:border-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"><p className="font-medium">{repo.name}</p><p className="mt-1 text-sm text-white/55">{repo.description}</p><p className="mt-3 text-xs text-orange-400">{repo.language} · ★ {repo.stars}</p></a>)}</div></div></div>}</section></ToolShell>;
}

function JobMatchTool({ resumeText, onBack }: { resumeText: string; onBack: () => void }) {
  const [job, setJob] = useState(""); const [result, setResult] = useState<JobMatch | null>(null);
  return <ToolShell title="Job Match" description="Paste a job description to see which skills are present in your saved resume text. The score is a simple matched-skills ratio, not a hiring prediction." onBack={onBack}><section className="rounded-3xl border border-white/10 bg-[#171717] p-6"><textarea value={job} onChange={(e) => setJob(e.target.value)} placeholder="Paste the job description here…" aria-label="Job description" className="min-h-64 w-full rounded-xl border border-white/10 bg-[#121212] p-4 leading-6 outline-none focus:border-orange-500" /><button type="button" disabled={!job.trim() || !resumeText.trim()} onClick={() => setResult(matchJobDescription(resumeText, job))} className="mt-4 rounded-xl bg-orange-600 px-5 py-3 font-medium disabled:opacity-50">Match my resume</button>{!resumeText && <p className="mt-3 text-sm text-orange-300">Analyze a resume first so the matcher has real resume text to compare.</p>}{result && <div className="mt-7 space-y-5"><div className="flex items-baseline gap-3"><span className="text-5xl font-semibold text-orange-400">{result.score}%</span><span className="text-white/60">of detected skills matched</span></div><p className="text-sm text-white/50">Detected: {result.detected.join(", ") || "No supported skills detected"}</p><div className="grid gap-4 md:grid-cols-2"><div><h2 className="font-semibold text-emerald-300">Matched skills</h2><p className="mt-2 text-sm text-white/70">{result.matched.join(", ") || "None detected"}</p></div><div><h2 className="font-semibold text-orange-300">Missing skills</h2><p className="mt-2 text-sm text-white/70">{result.missing.join(", ") || "None detected"}</p></div></div></div>}</section></ToolShell>;
}

function VersionTool({ onBack }: { onBack: () => void }) {
  const saved = JSON.parse(localStorage.getItem("proofline-resume-versions") || "[]") as { text: string; createdAt: string }[]; const [oldText, setOldText] = useState(saved.at(-2)?.text || ""); const [newText, setNewText] = useState(saved.at(-1)?.text || ""); const [result, setResult] = useState<ReturnType<typeof compareResumeVersions> | null>(null);
  return <ToolShell title="Version Comparison" description="Compare two resume versions saved in this browser. No upload or AI interpretation is involved." onBack={onBack}><section className="grid gap-4 rounded-3xl border border-white/10 bg-[#171717] p-6 md:grid-cols-2"><textarea value={oldText} onChange={(e) => setOldText(e.target.value)} placeholder="Earlier saved resume text" className="min-h-56 rounded-xl border border-white/10 bg-[#121212] p-4 outline-none focus:border-orange-500" /><textarea value={newText} onChange={(e) => setNewText(e.target.value)} placeholder="New resume text" className="min-h-56 rounded-xl border border-white/10 bg-[#121212] p-4 outline-none focus:border-orange-500" /><button type="button" onClick={() => setResult(compareResumeVersions(oldText, newText))} className="rounded-xl bg-orange-600 px-5 py-3 font-medium md:col-span-2">Compare versions</button>{result && <div className="space-y-4 text-sm md:col-span-2"><p>{result.previousWords} unique words → {result.currentWords} unique words</p><div className="grid gap-4 md:grid-cols-2"><div><h2 className="font-semibold text-emerald-300">Added</h2><p className="mt-2 text-white/70">{result.added.join(", ") || "None"}</p></div><div><h2 className="font-semibold text-orange-300">Removed</h2><p className="mt-2 text-white/70">{result.removed.join(", ") || "None"}</p></div></div></div>}</section></ToolShell>;
}

function ProgressTool({ onBack }: { onBack: () => void }) {
  const resume = localStorage.getItem("resume-lens-analyzer-text") || ""; const words = resume.trim() ? resume.trim().split(/\s+/).length : 0; const versions = JSON.parse(localStorage.getItem("proofline-resume-versions") || "[]") as unknown[];
  return <ToolShell title="Progress Dashboard" description="A small, honest view of activity saved in this browser. It does not invent scores or claim improvement without stored data." onBack={onBack}><section className="grid gap-4 md:grid-cols-3">{[[words, "Current resume words"], [versions.length, "Saved resume versions"], [resume ? "Ready" : "Empty", "Resume state"]].map(([value, label]) => <div key={label} className="rounded-3xl border border-white/10 bg-[#171717] p-6"><p className="text-3xl font-semibold text-orange-400">{value}</p><p className="mt-2 text-sm text-white/55">{label}</p></div>)}</section></ToolShell>;
}

function SettingsTool({ onBack }: { onBack: () => void }) {
  const [key, setKey] = useState(() => localStorage.getItem("proofline-gemini-key") || ""); const [saved, setSaved] = useState(false);
  return <ToolShell title="Settings" description="Your optional Gemini key is stored only in this browser. The server-side option uses GEMINI_API_KEY and never sends it to the client." onBack={onBack}><section className="max-w-xl rounded-3xl border border-white/10 bg-[#171717] p-6"><label className="text-sm font-medium" htmlFor="gemini-key">Your Gemini API key (optional)</label><input id="gemini-key" type="password" value={key} onChange={(e) => setKey(e.target.value)} className="mt-3 w-full rounded-xl border border-white/10 bg-[#121212] px-4 py-3 outline-none focus:border-orange-500" /><div className="flex flex-wrap gap-3"><button type="button" onClick={() => { localStorage.setItem("proofline-gemini-key", key); setSaved(true); }} className="mt-4 rounded-xl bg-orange-600 px-5 py-3 font-medium">Save locally</button><button type="button" onClick={exportLocalData} className="mt-4 rounded-xl border border-white/20 px-5 py-3">Export local data</button><button type="button" onClick={() => { if (window.confirm("Delete saved Proofline data from this browser?")) { deleteLocalData(); setKey(""); setSaved(false); } }} className="mt-4 rounded-xl border border-red-400/50 px-5 py-3 text-red-300">Delete local data</button></div>{saved && <p className="mt-3 text-sm text-emerald-300">Saved in this browser.</p>}</section></ToolShell>;
}

type Review = { score: number; strengths: string[]; gaps: string[]; next: string[]; prompt: string; stats: { words: number; sections: number; links: number } };
const checks = [
  { label: "Clear headline", terms: ["summary", "about", "profile", "objective", "developer", "student"] },
  { label: "Projects or experience", terms: ["experience", "projects", "project", "work", "employment", "freelance"] },
  { label: "Evidence and outcomes", terms: ["built", "improved", "increased", "reduced", "%", "users", "impact"] },
  { label: "Skills", terms: ["skills", "languages", "technologies", "javascript", "python", "react", "typescript", "java"] },
  { label: "Contact details", terms: ["email", "linkedin", "github", "contact"] },
  { label: "Education", terms: ["education", "university", "college", "degree"] },
];

function cleanResumeText(raw: string) {
  return raw
    .replace(/&#x20;|&#32;|&nbsp;/gi, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function analyze(raw: string, targetRole: string): Review {
  const text = cleanResumeText(raw);
  const lower = text.toLowerCase().replace(/[^a-z0-9+#.%@]+/g, " ");
  const words = text ? text.split(/\s+/).length : 0;
  const hasWholeWord = (term: string) => new RegExp(`\\b${term.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}\\b`, "i").test(lower);
  const contactSignals = /(?:[\\w.+-]+@[\\w-]+\\.[a-z]{2,}|\\b(?:linkedin|github)\\b|\\bemail\\b|\\bcontact\\b)/i.test(text);
  const hasTerm = (term: string) => term === "@" ? contactSignals : hasWholeWord(term);
  const sections = checks.filter((c) => c.terms.some(hasTerm)).length;
  const strengths = checks.filter((c) => c.terms.some(hasTerm)).map((c) => c.label);
  const gaps = checks.filter((c) => !c.terms.some(hasTerm)).map((c) => c.label);
  const next: string[] = [];
  if (!/[0-9%]/.test(text)) next.push("Add measurable outcomes: scale, time saved, users, revenue, or percentage change.");
  if (words < 180) next.push("Add enough context to show your role, decisions, and results; this looks very brief.");
  const linkCount = (text.match(/(?:https?:\/\/|www\.|github\.com|linkedin\.com|vercel\.app)/gi) || []).length;
  if (!linkCount && !lower.includes("linkedin") && !lower.includes("github")) next.push("Add one relevant portfolio, GitHub, LinkedIn, or live-demo link.");
  if (sections < 4) next.push("Use clear sections so a recruiter can scan the document in seconds.");
  if (!next.length) next.push("Tighten each bullet around action → tool → outcome, then ask a peer to proofread it.");
  const score = Math.min(98, Math.max(25, Math.round((sections / checks.length) * 75 + (/[0-9%]/.test(text) ? 15 : 0) + (words > 180 ? 10 : 0))));
  const prompt = `You are a senior ${targetRole || "software engineering"} recruiter and resume editor. Rewrite my resume for ${targetRole || "a suitable software role"}. Use only facts already present—do not invent metrics, employers, tools, dates, titles, or responsibilities. Preserve every real project, certification, technology, and link. Keep the original section structure but improve clarity, grammar, ordering, and bullet strength.\n\nDetected strengths: ${strengths.join(", ") || "none confidently detected"}.\nDetected gaps to fix: ${gaps.join(", ") || "none"}.\n\nReturn exactly:\n1. A complete revised resume in plain text with headings: SUMMARY, EDUCATION, EXPERIENCE, PROJECTS, SKILLS, CERTIFICATIONS, and INTERESTS when present.\n2. Three stronger bullet alternatives for the weakest project or experience bullets, using action + technology + outcome only where supported.\n3. A short change log.\n4. Questions for facts I must supply before claiming an outcome.\n\nSOURCE DOCUMENT (preserve all facts and links):\n${text}`;
  return { score, strengths, gaps, next, prompt, stats: { words, sections, links: linkCount } };
}

async function readFile(file: File) {
  if (file.type === "text/plain" || /\.(txt|md|markdown|html?)$/i.test(file.name)) return file.text();
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
    const pdf = await getDocument({ data: await file.arrayBuffer() }).promise;
    const pages: string[] = [];
    const links = new Set<string>();
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const lines: { y: number; text: string }[] = [];
      for (const item of content.items) {
        if ("str" in item && item.str.trim()) {
          const y = Math.round(item.transform[5]);
          const line = lines.find((candidate) => Math.abs(candidate.y - y) < 3);
          if (line) line.text += ` ${item.str}`; else lines.push({ y, text: item.str });
        }
      }
      pages.push(lines.sort((a, b) => b.y - a.y).map((line) => line.text).join("\n"));
      const annotations = await page.getAnnotations();
      annotations.forEach((annotation) => { if (annotation.subtype === "Link" && annotation.url) links.add(annotation.url); });
    }
    const embeddedLinks = links.size ? `\n\nEMBEDDED LINKS:\n${[...links].join("\n")}` : "";
    return `${pages.join("\n\n")} ${embeddedLinks}`;
  }
  throw new Error("This version reads PDF, TXT, Markdown, and HTML files. Paste DOCX text below for now.");
}

export function ResumeAnalyzer({ onBack }: { onBack?: () => void }) {
  const [text, setText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [fileName, setFileName] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [aiText, setAiText] = useState(""); const [aiError, setAiError] = useState(""); const [aiBusy, setAiBusy] = useState(false);
  const run = (value = text) => { setError(""); if (!value.trim()) { setError("Add a file or paste your portfolio, CV, or resume text first."); return; } localStorage.setItem("resume-lens-analyzer-text", value); const versions = JSON.parse(localStorage.getItem("proofline-resume-versions") || "[]") as { text: string; createdAt: string }[]; if (versions.at(-1)?.text !== value) { versions.push({ text: value, createdAt: new Date().toISOString() }); localStorage.setItem("proofline-resume-versions", JSON.stringify(versions.slice(-20))); } localStorage.setItem("proofline-review-count", String(Number(localStorage.getItem("proofline-review-count") || "0") + 1)); setReview(analyze(value, targetRole)); };
  const improveWithGemini = async () => { if (!review) return; setAiBusy(true); setAiError(""); try { setAiText(await askGemini(review.prompt, localStorage.getItem("proofline-gemini-key") || undefined)); } catch (e) { setAiError(e instanceof Error ? e.message : "AI is unavailable."); } finally { setAiBusy(false); } };
  const upload = async (file?: File) => { if (!file) return; setBusy(true); setError(""); try { const value = await readFile(file); setText(value); setFileName(file.name); run(value); } catch (e) { setError(e instanceof Error ? e.message : "Could not read that file."); } finally { setBusy(false); } };
  const onDrop = (event: DragEvent<HTMLLabelElement>) => { event.preventDefault(); void upload(event.dataTransfer.files[0]); };
  const report = useMemo(() => review, [review]);
  return <main className="min-h-screen bg-[#101010] px-5 py-8 text-[#f1f1f1] md:px-10"><div className="mx-auto max-w-6xl">
    <header className="flex items-center justify-between"><button type="button" onClick={onBack} className="flex items-center gap-3 font-semibold focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/50"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ec5c13]">R</span>Resume Lens</button><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/50">Private browser review</span></header>
    <section className="py-16 md:max-w-4xl"><p className="mb-4 text-xs uppercase tracking-[.22em] text-[#ec5c13]">Portfolio · CV · Resume</p><h1 className="text-5xl font-medium leading-[1.02] tracking-[-.05em] md:text-7xl">Know what your <span className="text-white/40">work says.</span></h1><p className="mt-6 max-w-2xl text-lg leading-8 text-white/55">Upload a document or paste your text. Resume Lens checks clarity, evidence, structure, skills, and contact signals—then gives you a practical list of what is strong and what to fix.</p></section>
    <section className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]"><div className="rounded-3xl border border-white/10 bg-[#171717] p-6"><h2 className="text-xl">1. Add your work</h2><label onDragOver={(e) => e.preventDefault()} onDrop={onDrop} className="mt-5 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/20 bg-[#121212] px-6 text-center hover:border-[#ec5c13]"><span className="text-3xl text-[#ec5c13]">↑</span><span className="mt-3 text-sm text-white/70">Drop a PDF, TXT, Markdown, or HTML file</span><span className="mt-1 text-xs text-white/35">or click to browse</span><input type="file" accept=".pdf,.txt,.md,.markdown,.html,.htm,text/plain,application/pdf" className="hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => void upload(e.target.files?.[0])} /></label>{fileName && <p className="mt-3 text-xs text-[#ec5c13]">Loaded: {fileName}</p>}<textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Or paste your portfolio, CV, or resume text here..." className="mt-5 h-48 w-full resize-none rounded-2xl border border-white/10 bg-[#121212] p-4 text-sm leading-6 text-white outline-none placeholder:text-white/25 focus:border-[#ec5c13]" />{error && <p className="mt-3 text-sm text-red-300">{error}</p>}<button disabled={busy} onClick={() => run()} className="mt-4 w-full rounded-xl bg-[#ec5c13] px-5 py-3 text-sm font-medium hover:bg-[#f07832] disabled:opacity-50">{busy ? "Reading file…" : "Review my work"}</button></div>
    <div className="rounded-3xl border border-white/10 bg-[#171717] p-6"><div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-[.2em] text-[#ec5c13]">2. Get feedback</p><h2 className="mt-2 text-2xl">Your review</h2></div>{report && <div className="grid h-16 w-16 place-items-center rounded-full border-4 border-[#ec5c13] text-xl">{report.score}</div>}</div>{!report ? <div className="mt-20 text-center text-white/35"><div className="text-5xl">◌</div><p className="mt-4">Your strengths and gaps will appear here.</p></div> : <div className="mt-8 space-y-7"><div className="grid grid-cols-3 gap-3">{[[report.stats.words,"words"],[report.stats.sections,"signals"],[report.stats.links,"links"]].map(([value,label]) => <div key={label} className="rounded-2xl bg-[#121212] p-4"><p className="text-2xl">{value}</p><p className="mt-1 text-xs text-white/40">{label}</p></div>)}</div><div><h3 className="text-sm font-medium text-emerald-300">What is working</h3><ul className="mt-3 space-y-2 text-sm text-white/65">{(report.strengths.length ? report.strengths : ["No strong signals detected yet"]).map((item) => <li key={item}>✓ {item}</li>)}</ul></div><div><h3 className="text-sm font-medium text-amber-300">What needs attention</h3><ul className="mt-3 space-y-2 text-sm text-white/65">{(report.gaps.length ? report.gaps : ["The core sections are present"]).map((item) => <li key={item}>△ {item}</li>)}</ul></div><div><h3 className="text-sm font-medium text-[#ec5c13]">Next improvements</h3><ul className="mt-3 space-y-2 text-sm leading-6 text-white/65">{report.next.map((item) => <li key={item}>→ {item}</li>)}</ul></div><div className="rounded-2xl border border-[#ec5c13]/30 bg-[#ec5c13]/8 p-5"><h3 className="text-sm font-medium text-[#ec5c13]">Prompt for an AI editor</h3><p className="mt-2 text-xs leading-5 text-white/45">Copy this into ChatGPT or Claude to improve the document without inventing achievements.</p><textarea readOnly value={report.prompt} className="mt-4 h-36 w-full resize-none rounded-xl border border-white/10 bg-[#121212] p-3 text-xs leading-5 text-white/60" /><div className="flex flex-wrap gap-2"><button onClick={() => void navigator.clipboard?.writeText(report.prompt)} className="mt-3 rounded-lg border border-[#ec5c13]/50 px-3 py-2 text-xs text-[#ec5c13]">Copy prompt</button><button onClick={() => void improveWithGemini()} disabled={aiBusy} className="mt-3 rounded-lg bg-[#ec5c13] px-3 py-2 text-xs font-medium text-white disabled:opacity-50">{aiBusy ? "Asking Gemini…" : "Improve with Gemini"}</button></div>{aiError && <p role="alert" className="mt-3 text-xs text-red-300">{aiError}</p>}{aiText && <textarea readOnly value={aiText} aria-label="Gemini response" className="mt-4 h-48 w-full resize-none rounded-xl border border-white/10 bg-[#121212] p-3 text-xs leading-5 text-white/70" />}</div></div>}</div></section>
    <footer className="mt-16 border-t border-white/10 py-6 text-xs text-white/35">Resume Lens is a local heuristic review, not an ATS guarantee or hiring decision. Your uploaded text stays in this browser session.</footer>
  </div></main>;
}

export default function MarketingFeatureBento() {
  const [showAnalyzer, setShowAnalyzer] = useState(false);
  const [showStudio, setShowStudio] = useState(false);
  const [showGithub, setShowGithub] = useState(false);
  const [showJobMatch, setShowJobMatch] = useState(false);
  const [showVersion, setShowVersion] = useState(false); const [showProgress, setShowProgress] = useState(false); const [showSettings, setShowSettings] = useState(false);
  const [studioText, setStudioText] = useState(() => localStorage.getItem("resume-lens-analyzer-text") || "");
  if (showStudio) return <Suspense fallback={<main className="grid min-h-screen place-items-center">Loading CV Studio…</main>}><CvStudio initialText={studioText} onBack={() => setShowStudio(false)} /></Suspense>;
  if (showGithub) return <GithubAnalyzer onBack={() => setShowGithub(false)} />;
  if (showJobMatch) return <JobMatchTool resumeText={localStorage.getItem("resume-lens-analyzer-text") || ""} onBack={() => setShowJobMatch(false)} />;
  if (showVersion) return <VersionTool onBack={() => setShowVersion(false)} />; if (showProgress) return <ProgressTool onBack={() => setShowProgress(false)} />; if (showSettings) return <SettingsTool onBack={() => setShowSettings(false)} />;
  return showAnalyzer ? <ResumeAnalyzer onBack={() => setShowAnalyzer(false)} /> : <><BouncyCardsFeatures onAnalyze={() => setShowAnalyzer(true)} onStudio={() => { setStudioText(localStorage.getItem("resume-lens-analyzer-text") || ""); setShowStudio(true); }} onGithub={() => setShowGithub(true)} onJobMatch={() => setShowJobMatch(true)} onVersion={() => setShowVersion(true)} onProgress={() => setShowProgress(true)} /><div className="mx-auto flex max-w-7xl justify-center gap-4 px-4 pb-8 text-xs text-slate-500"><button type="button" onClick={() => setShowSettings(true)} className="underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">Settings</button><button type="button" onClick={() => setShowProgress(true)} className="underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500">Dashboard</button></div></>;
}
