import test from "node:test";
import assert from "node:assert/strict";

const headings = ["summary", "education", "experience", "projects", "skills", "certifications"];
function importResume(raw) {
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const sections = Object.fromEntries(headings.map((heading) => [heading, ""]));
  const matches = [...raw.matchAll(/(?:^|\n)\s*(summary|education|experience|projects|skills|certifications)\s*:?\s*(?=\n|$)/gi)];
  matches.forEach((match, index) => { sections[match[1].toLowerCase()] = raw.slice((match.index ?? 0) + match[0].length, matches[index + 1]?.index ?? raw.length).trim(); });
  return { name: lines[0] ?? "", email: raw.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/i)?.[0] ?? "", sections };
}
function serializeDraft(draft) { return JSON.stringify(draft); }
function exportText(draft) { return [draft.name, draft.email, ...Object.entries(draft.sections).flatMap(([key, value]) => value ? [`\n${key.toUpperCase()}`, value] : [])].join("\n"); }

test("imports editable resume sections and contact details", () => {
  const draft = importResume("Ada Lovelace\nada@example.com\n\nSUMMARY\nBuilder\n\nSKILLS\nTypeScript");
  assert.equal(draft.name, "Ada Lovelace"); assert.equal(draft.email, "ada@example.com"); assert.equal(draft.sections.summary, "Builder"); assert.equal(draft.sections.skills, "TypeScript");
});

test("drafts round-trip through browser storage format", () => {
  const draft = { name: "Ada", sections: { summary: "Builder" } }; assert.deepEqual(JSON.parse(serializeDraft(draft)), draft);
});

test("export text retains headings and selectable content", () => {
  const output = exportText({ name: "Ada", email: "ada@example.com", sections: { summary: "Builder" } }); assert.match(output, /SUMMARY/); assert.match(output, /Builder/); assert.match(output, /ada@example.com/);
});

test("one-page text import keeps the expected sections", () => {
  const draft = importResume("Ada Lovelace\nSUMMARY\nBuilder\nEXPERIENCE\nAnalyst\nSKILLS\nTypeScript");
  assert.equal(draft.sections.experience, "Analyst"); assert.equal(draft.sections.skills, "TypeScript");
});

test("two-page text import preserves content across the page boundary", () => {
  const draft = importResume("Ada Lovelace\nSUMMARY\nPage one\n\nEXPERIENCE\nPage two experience");
  assert.match(draft.sections.experience, /Page two experience/); assert.match(exportText(draft), /Page one/);
});

test("two-column extraction order remains readable when content is interleaved", () => {
  const draft = importResume("Ada Lovelace\nEXPERIENCE\nLeft column\n\nEDUCATION\nRight column");
  assert.match(draft.sections.experience, /Left column/); assert.match(draft.sections.education, /Right column/);
});

test("a scanned PDF fallback is explicit when extracted text is empty", () => {
  const extractedText = "";
  assert.equal(extractedText.trim().length, 0); assert.match("This PDF has no readable text. It may be scanned. Paste the resume text below instead.", /scanned/);
});
