import { motion } from "framer-motion";
import { useEffect, useState, type PropsWithChildren } from "react";
import { getInitialDarkMode } from "@/lib/local-data";

type BounceCardProps = PropsWithChildren<{ className?: string; live?: boolean; onClick?: () => void }>;
type CardTitleProps = PropsWithChildren;

const features = [
  { title: "Resume Analyzer", label: "Analyze your resume", tone: "from-orange-400 to-amber-500", live: true },
  { title: "CV Studio", label: "Open studio", tone: "from-violet-400 to-indigo-500", live: true },
  { title: "GitHub Analyzer", label: "Analyze public profile", tone: "from-sky-400 to-cyan-500", live: true },
  { title: "Job Match", label: "Match a job description", tone: "from-emerald-400 to-green-500", live: true },
  { title: "Version Comparison", label: "Compare saved versions", tone: "from-pink-400 to-rose-500", live: true },
  { title: "Progress Dashboard", label: "View saved progress", tone: "from-blue-400 to-indigo-500", live: true },
] as const;

function BounceCard({ className = "", children, live = false, onClick }: BounceCardProps) {
  const card = (
    <motion.div
      whileHover={live ? { scale: 0.97, rotate: "-1deg" } : undefined}
      whileTap={live ? { scale: 0.98 } : undefined}
      className={`group relative min-h-[260px] overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-100 p-6 text-slate-900 shadow-sm dark:border-white/10 dark:bg-white/10 dark:text-white ${live ? "cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/50" : ""} ${className}`}
      onClick={onClick}
      onKeyDown={(event) => { if (live && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onClick?.(); } }}
      role={live ? "button" : undefined}
      tabIndex={live ? 0 : undefined}
    >
      {children}
    </motion.div>
  );
  return card;
}

function CardTitle({ children }: CardTitleProps) {
  return <h3 className="relative z-10 text-center text-2xl font-semibold tracking-tight md:text-3xl">{children}</h3>;
}

export function BouncyCardsFeatures({ onAnalyze, onStudio, onGithub, onJobMatch, onVersion, onProgress }: { onAnalyze: () => void; onStudio: () => void; onGithub: () => void; onJobMatch: () => void; onVersion: () => void; onProgress: () => void }) {
  const [dark, setDark] = useState(getInitialDarkMode);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("proofline-theme", dark ? "dark" : "light"); }, [dark]);
  return (
    <section className="mx-auto min-h-screen max-w-7xl px-4 py-10 text-slate-900 dark:text-slate-100 md:py-16">
      <div className="mb-8 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end md:px-8">
        <div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-500">Proofline · private browser review</p><h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-6xl">Build a better resume <span className="text-slate-400 dark:text-slate-500">with Proofline</span></h1></div>
        <div className="flex items-center gap-3"><button type="button" onClick={() => setDark((value) => !value)} className="rounded-lg border border-orange-500 px-3 py-2 text-xs text-orange-500">{dark ? "Light mode" : "Dark mode"}</button><motion.button type="button" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onAnalyze} className="whitespace-nowrap rounded-xl bg-slate-900 px-5 py-3 font-medium text-white shadow-xl transition-colors hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/50 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200">Analyze my resume</motion.button></div>
      </div>
      <div className="grid grid-cols-12 gap-4">
        {features.map((feature) => { const action = feature.title === "Resume Analyzer" ? onAnalyze : feature.title === "CV Studio" ? onStudio : feature.title === "GitHub Analyzer" ? onGithub : feature.title === "Job Match" ? onJobMatch : feature.title === "Version Comparison" ? onVersion : feature.title === "Progress Dashboard" ? onProgress : undefined; return <BounceCard key={feature.title} live={feature.live} onClick={action} className="col-span-12 md:col-span-6 xl:col-span-4"><CardTitle>{feature.title}</CardTitle><div className={`absolute bottom-0 left-4 right-4 top-28 rounded-t-2xl bg-gradient-to-br ${feature.tone} p-4 transition-transform duration-300 ${feature.live ? "translate-y-8 group-hover:translate-y-3 group-hover:rotate-[2deg]" : "translate-y-8"}`}><span className="block text-center text-sm font-semibold text-white/90">{feature.label}</span>{feature.live && <span className="mt-2 block text-center text-xs text-white/70">Click to open</span>}</div></BounceCard>; })}
      </div>
    </section>
  );
}
