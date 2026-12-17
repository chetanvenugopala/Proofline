<div align="center">

<img src="docs/logo.svg" alt="Resume Lens logo" width="96" height="96" />

# Resume Lens

**Understand what your resume, CV, or portfolio is really communicating.**

Resume Lens is a privacy-first web application that reviews uploaded documents and pasted text for structure, evidence, skills, contact details, links, and clarity. It gives practical feedback and creates a fact-safe prompt for an AI editor.

![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Vercel-brightgreen)
![Build](https://img.shields.io/badge/build-Vite-646cff?logo=vite&logoColor=white)
![Live demo](https://img.shields.io/badge/Live%20demo-Resume%20Lens-ff6b6b?logo=vercel&logoColor=white)
![Problems overcome](https://img.shields.io/badge/Problems%20overcome-read%20the%20log-8b5cf6)
![Updates](https://img.shields.io/badge/Updates-changelog-6c63ff)

[Open the live Proofline app →](https://tryproofline.vercel.app/)

[View the GitHub repository →](https://github.com/chetanvenugopala/resume-evolve)

</div>

## Start here

| Need | Go to |
|---|---|
| Try the live app | [Proofline on Vercel](https://tryproofline.vercel.app/) |
| View the source | [GitHub repository](https://github.com/chetanvenugopala/resume-evolve) |
| Run the app | [Run locally](#run-locally) |
| Understand the workflow | [How to use it](#how-to-use-it) |
| Review the UI | [UI preview](#ui-preview) |
| See known limitations | [Reliability and limits](#reliability-and-limits) |
| Understand changes | [Problems overcome](problems%20and%20updates/problems.md) |
| See the changelog | [Updates](problems%20and%20updates/updates.md) |
| Read the license | [MIT License](LICENSE) |

## What it does

Resume Lens supports a practical review loop:

1. Add a PDF, TXT, Markdown, or HTML file, or paste the document text.
2. Extract the readable content and the links that are actually embedded in a PDF.
3. Review six signals: headline, experience/projects, evidence, skills, contact details, and education.
4. Get strengths, gaps, next improvements, word count, detected signals, and embedded-link count.
5. Copy a structured AI editing prompt that preserves facts and asks questions instead of inventing achievements.

## Features

- PDF.js page-by-page text extraction
- Embedded PDF annotation-link extraction
- Paste handling that preserves headings, bullets, line breaks, and encoded spaces
- Strengths and gaps with actionable next steps
- Fact-safe AI editor prompt
- Empty-input and unsupported-file validation
- Browser-session processing with no application server
- Responsive Vercel-ready React interface
- GitHub public-profile analysis with browser caching and rate-limit handling
- Transparent pasted-job skill matching
- Local version comparison, progress dashboard, export, and deletion
- Optional Gemini server endpoint and user-key mode
- Direct routes with browser Back/Forward support: `/`, `/analyzer`, `/cv-studio`, `/github`, `/job-match`, `/compare`, `/dashboard`, and `/settings`
- Version comparison with two independent upload or paste inputs
- GitHub public-data experience estimate with reasons and next steps

## UI preview

![Resume Lens interface preview](docs/screenshots/ui-overview.svg)

The interface is intentionally split into two clear steps: add the document, then inspect the review. The uploaded source remains visible in the input area so the user can compare the feedback with the original content.

## How it works

### Browser-only architecture

```mermaid
flowchart LR
    subgraph Browser["Browser only — no backend"]
        UI["React UI<br/>marketing-feature-bento.tsx"]
        READ["readFile()<br/>TXT / MD / HTML / PDF"]
        PDFJS["PDF.js + bundled worker<br/>text items + link annotations"]
        ANALYZE["analyze()<br/>heuristic checks + score"]
        PROMPT["AI editor prompt builder"]
    end
    subgraph Build["Build tooling"]
        VITE["Vite"]
        TW["Tailwind CSS"]
        TS["TypeScript strict<br/>tsc --noEmit"]
    end
    USER(["Student / job seeker"]) --> UI
    UI --> READ
    READ --> PDFJS
    READ --> ANALYZE
    PDFJS --> ANALYZE
    ANALYZE --> UI
    ANALYZE --> PROMPT
    PROMPT --> UI
    VITE -. bundles .-> UI
    TW -. styles .-> UI
    TS -. type-checks .-> UI
```

### Review flow

```mermaid
sequenceDiagram
    actor U as User
    participant UI as Resume Lens UI
    participant R as readFile
    participant A as analyze
    U->>UI: Drop a file or paste text
    alt File uploaded
        UI->>R: Read file
        R-->>UI: Extracted text and embedded links
    else Pasted text
        UI->>UI: Use textarea content
    end
    UI->>UI: Validate and clean input
    UI->>A: Run analysis
    A-->>UI: Score, strengths, gaps, next steps, prompt
    UI-->>U: Render review panel
    U->>UI: Click Copy prompt
    UI-->>U: Prompt copied to clipboard
```

### PDF extraction

```mermaid
flowchart TD
    F["PDF file"] --> D["getDocument on ArrayBuffer"]
    D --> L{"For each page"}
    L --> T["getTextContent"]
    T --> G["Group text items into lines<br/>by Y position"]
    G --> S["Sort lines top to bottom"]
    L --> AN["getAnnotations"]
    AN --> LK["Collect embedded Link URLs"]
    S --> J["Join pages with blank lines"]
    LK --> E["Append embedded-links block"]
    J --> OUT["Plain text for analysis"]
    E --> OUT
```

### Deployment and privacy

```mermaid
flowchart LR
    Push["git push"] --> GH["GitHub"]
    GH --> Vercel["Vercel<br/>auto-deploy"]
    Vercel --> Build["npm install → tsc --noEmit → vite build"]
    Build --> CDN["Vercel CDN<br/>static hosting"]
    CDN --> Live(["tryproofline.vercel.app"])
```

Uploaded files, extracted text, review results, and generated prompts stay in the browser session. There are no server uploads, accounts, databases, or analytics in this project. Data leaves the browser only if the user manually copies the prompt into another AI editor.

The optional Gemini endpoint requires a Vercel environment variable named `GEMINI_API_KEY`. Google login and Firestore sync require [docs/AUTH.md](docs/AUTH.md); they are intentionally unavailable until configured. PDFs are never synced or uploaded to Firebase Storage.

## How to use it

1. Open the app or navigate directly to one of the routes below.
2. Use **Resume Analyzer** to drop a PDF or paste resume text, then select **Review my work**.
3. Use **CV Studio** to load and edit a PDF locally.
4. Use **GitHub Analyzer** for a public profile estimate, or **Job Match** for a resume and target job.
5. Use **Version Comparison** to upload or paste old and new resume versions.
6. Review the **Dashboard** and manage local preferences in **Settings**.

### Routes

| Route | Purpose |
|---|---|
| `/` | Proofline home and tool cards |
| `/analyzer` | Resume review and optional Gemini improvement |
| `/cv-studio` | Browser-local PDF editor |
| `/github` | Public GitHub profile and repository analysis |
| `/job-match` | Resume-to-job skill matching |
| `/compare` | Compare two resume versions and scores |
| `/dashboard` | Saved local resume progress |
| `/settings` | Theme, local export, deletion, and optional Gemini key |

## Reliability and limits

| Input | Behavior |
|---|---|
| Text-based PDF | PDF.js extracts text items page by page and reads the PDF's embedded link annotations |
| TXT / Markdown / HTML | Text is normalized while preserving meaningful line breaks and headings |
| Scanned or image-only PDF | Requires OCR; the app does not pretend an image has selectable text |
| DOCX | Not currently supported; add a parser before treating DOCX feedback as reliable |

The score is a first-pass heuristic, not an ATS guarantee, hiring decision, or claim that a resume is “good” in an absolute sense. Always verify extracted text and links before acting on feedback.

## How the review works

The analyzer checks for six signals:

| Signal | Examples |
|---|---|
| Clear headline | Summary, profile, developer, student, objective |
| Projects or experience | Experience, projects, freelance, employment |
| Evidence and outcomes | Built, improved, users, percentages, impact |
| Skills | Skills, languages, technologies, React, Python, JavaScript |
| Contact details | Email, phone, LinkedIn, GitHub, contact |
| Education | Education, university, college, degree |

The score rewards detected structure, measurable evidence, and enough context. It is deliberately bounded so a heuristic cannot present itself as a perfect evaluation.

## Run locally

### Prerequisites

- Node.js 18 or later
- npm

### Install and start

```bash
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`.

### Production build

```bash
npm run build
```

## Project structure

```
resume-evolve/
├── src/components/ui/marketing-feature-bento.tsx  # Resume Lens UI and analysis logic
├── src/index.css                                  # Theme and layout styles
├── src/main.tsx                                   # React entry point
├── docs/
│   ├── logo.svg                                   # Project mark
│   └── screenshots/ui-overview.svg                # README UI preview
├── problems and updates/
│   ├── problems.md                                # Verified problems overcome
│   └── updates.md                                 # Verified change history
├── LICENSE                                        # MIT License
├── package.json
└── README.md
```

## Tech stack

| Technology | Purpose |
|---|---|
| React | UI state, upload flow, and result rendering |
| TypeScript | Typed analysis results and file handling |
| Tailwind CSS | Responsive interface styling |
| PDF.js | Text and embedded annotation-link extraction |
| Vite | Local development and production bundling |
| Vercel | Deployment target |

## Project status

| Item | Status |
|---|---|
| Portfolio/CV/resume paste review | ✅ Done |
| Text-based PDF upload and embedded-link extraction | ✅ Done |
| TXT/Markdown/HTML upload | ✅ Done |
| Strengths, gaps, and next steps | ✅ Done |
| AI editor prompt | ✅ Done |
| OCR for scanned PDFs | 🔲 Future scope |
| DOCX parsing | 🔲 Future scope |

## Future scope

- Add OCR for scanned PDFs
- Add DOCX parsing
- Add job-description comparison
- Add exportable review reports
- Add automated browser and PDF fixture tests

## License

Resume Lens is released under the [MIT License](LICENSE).
