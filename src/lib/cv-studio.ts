export type CvSectionKey = "summary" | "education" | "experience" | "projects" | "skills" | "certifications" | "unsorted";
export type CvSection = { id: CvSectionKey; title: string; body: string; visible: boolean };
export type CvDraft = { name: string; email: string; phone: string; location: string; links: string; sections: CvSection[]; template: "classic" | "compact"; font: "sans" | "serif"; spacing: "comfortable" | "compact"; accent: string };

export const sectionDefaults: CvSection[] = [
  { id: "summary", title: "Summary", body: "", visible: true }, { id: "education", title: "Education", body: "", visible: true },
  { id: "experience", title: "Experience", body: "", visible: true }, { id: "projects", title: "Projects", body: "", visible: true },
  { id: "skills", title: "Skills", body: "", visible: true }, { id: "certifications", title: "Certifications", body: "", visible: true },
  { id: "unsorted", title: "Unsorted", body: "", visible: true },
];

export function blankDraft(): CvDraft { return { name: "", email: "", phone: "", location: "", links: "", sections: sectionDefaults.map((section) => ({ ...section })), template: "classic", font: "sans", spacing: "comfortable", accent: "#ea580c" }; }

function sectionText(raw: string, names: string[]) { const pattern = new RegExp(`(?:^|\\n)\\s*(${names.join("|")})\\s*:?\\s*\\n?`, "i"); return pattern.exec(raw); }
export function importResume(raw: string): CvDraft {
  const draft = blankDraft(); const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  draft.name = lines[0] || "";
  draft.email = raw.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)?.[0] || "";
  draft.links = (raw.match(/(?:https?:\/\/|www\.)\S+/gi) || []).join("\n");
  const sectionNames: Record<CvSectionKey, string[]> = { summary: ["summary", "profile", "objective"], education: ["education"], experience: ["experience", "employment", "work history"], projects: ["projects", "project experience"], skills: ["skills", "technical skills"], certifications: ["certifications", "certificates"], unsorted: [] };
  const headings = [...raw.matchAll(/(?:^|\n)\s*(summary|profile|objective|education|experience|employment|work history|projects|project experience|skills|technical skills|certifications|certificates)\s*:?[ \t]*(?=\n|$)/gi)].map((match) => ({ name: match[1].toLowerCase(), index: match.index || 0, end: (match.index || 0) + match[0].length }));
  (Object.keys(sectionNames) as CvSectionKey[]).forEach((id) => { const heading = headings.find((item) => sectionNames[id].includes(item.name)); if (!heading) return; const next = headings.find((item) => item.index > heading.index); const body = raw.slice(heading.end, next?.index ?? raw.length).trim(); draft.sections.find((section) => section.id === id)!.body = body; });
  const firstHeading = headings[0]; const preamble = raw.slice(0, firstHeading?.index ?? raw.length).replace(lines[0] || "", "").trim();
  draft.sections.find((section) => section.id === "unsorted")!.body = preamble;
  const contact = lines.slice(0, 5).join(" "); draft.phone = contact.match(/(?:\+?\d[\d ()-]{7,}\d)/)?.[0] || ""; draft.location = lines.find((line) => /,/.test(line) && !line.includes("@")) || "";
  return draft;
}

export function serializeDraft(draft: CvDraft) { return JSON.stringify(draft); }
export function exportText(draft: CvDraft) { return [draft.name, [draft.email, draft.phone, draft.location, draft.links].filter(Boolean).join(" · "), ...draft.sections.filter((section) => section.visible && section.body.trim()).flatMap((section) => [`\n${section.title.toUpperCase()}`, section.body])].filter(Boolean).join("\n"); }
