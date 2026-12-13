# Resume Lens — Portfolio & Resume Reviewer

> A private, browser-based review tool for portfolios, CVs, and resumes.

## What It Does

Resume Lens lets someone upload a document or paste their text, then gives a fast first-pass review. It checks whether the work communicates a clear profile, experience or projects, measurable outcomes, skills, contact details, and education. The result separates strengths, gaps, and practical next improvements.

## Features

- Drag-and-drop or browse for PDF, TXT, Markdown, or HTML files
- Paste text directly for quick review
- Heuristic score with word count, detected signals, and links
- Strengths: sections and signals that are already present
- Gaps: important information that appears to be missing
- Next improvements: actionable suggestions about evidence, structure, and links
- Copy-ready AI editor prompt that asks for improvements without inventing achievements
- Local browser session: uploaded text is not sent to a server
- Empty-input validation and readable error states

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm

### Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

### Production build

```bash
npm run build
```

## Supported Files

| File | Support |
|---|---|
| PDF | PDF.js reads text items page by page and reads embedded link annotations exactly from the PDF |
| TXT | Full support |
| Markdown | Full support as text |
| HTML | Full support as text |

Scanned/image-only PDFs still need OCR; this app does not pretend that a visual image has selectable text. DOCX files need a server-side parser and are intentionally called out instead of silently producing an unreliable review.

## AI Improvement Prompt

After reviewing a document, Resume Lens generates a copy-ready prompt for ChatGPT, Claude, or another AI editor. It includes the detected gaps and instructs the model to preserve real facts, avoid invented achievements, use action → tool → outcome bullets, and return questions for missing information. The prompt can be copied with one click.

## How the Score Works

The score is a lightweight first-pass signal, not an ATS guarantee or hiring decision. It checks six areas: headline/profile, experience/projects, evidence/outcomes, skills, contact details, and education. It adds points for measurable evidence and enough context, then caps the result at 98 so the tool does not pretend a heuristic is a perfect evaluation.

## Project Structure

```
bento/
├── src/components/ui/marketing-feature-bento.tsx  # Reviewer UI and analysis logic
├── src/index.css                                  # Theme and layout styles
├── src/main.tsx                                   # React entry point
├── package.json
└── README.md
```

## Tech Stack

| Technology | Purpose |
|---|---|
| React | UI state, upload flow, and result rendering |
| TypeScript | Typed analysis results and file handling |
| Tailwind CSS | Responsive interface styling |
| Vite | Local development and production bundling |

## Project Status

| Item | Status |
|---|---|
| Portfolio/CV/resume paste review | ✅ Done |
| PDF/TXT/Markdown/HTML upload flow | ✅ Done |
| Strengths, gaps, and next steps | ✅ Done |
| Server-side OCR and DOCX parsing | 🔲 Future scope |

## Future Scope

- Add OCR for scanned PDFs
- Add DOCX parsing with a server-side conversion step
- Add job-description comparison and role-specific feedback
- Add exportable review reports

## License

This project is for learning and portfolio purposes.

<div align="center">

### More from Chetan

[Visit my portfolio →](https://portfolio-beta-gilt-29.vercel.app)

</div>
