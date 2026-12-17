<div align="center">

<a href="https://tryproofline.vercel.app/"><img src="docs/logo.svg" alt="Open Proofline" width="96" height="96" /></a>

# Proofline

**Check, improve and track your resume in the browser.**

[Live demo](https://tryproofline.vercel.app/) · [License: MIT](LICENSE) · [Platform](https://tryproofline.vercel.app/) · [Build](#run-locally) · [Problems overcome](problems%20and%20updates/problems.md) · [Updates](problems%20and%20updates/updates.md)

<a href="https://tryproofline.vercel.app/"><img src="docs/screenshots/ui-overview.svg" alt="Proofline interface preview. Click to open the app." /></a>

</div>

## Tools

| Tool | What it does |
|---|---|
| [Resume Analyzer](https://tryproofline.vercel.app/analyzer) | Reviews a PDF, TXT, Markdown or HTML file, or pasted text |
| [CV Studio](https://tryproofline.vercel.app/cv-studio) | Adds text boxes to a PDF and exports a copy |
| [GitHub Analyzer](https://tryproofline.vercel.app/github) | Shows a public profile, top repositories and a basic level estimate |
| [Job Match](https://tryproofline.vercel.app/job-match) | Compares resume skills with a job description |
| [Version Comparison](https://tryproofline.vercel.app/compare) | Shows words added and removed between two resumes |
| [Progress Dashboard](https://tryproofline.vercel.app/dashboard) | Summarises reviews saved in this browser |
| [Settings](https://tryproofline.vercel.app/settings) | Manages your own Gemini key, data export and deletion |

## Workflow

### App map

| Screen | Route |
|---|---|
| Home | `/` |
| Resume Analyzer | `/analyzer` |
| CV Studio | `/cv-studio` |
| GitHub Analyzer | `/github` |
| Job Match | `/job-match` |
| Version Comparison | `/compare` |
| Progress Dashboard | `/dashboard` |
| Settings | `/settings` |

### Resume flow

```mermaid
flowchart TD
    U["Upload or paste resume"] --> R["Read in the browser"]
    R --> Q["Rule-based review and score"]
    Q --> L[("Browser storage<br/>text and versions")]
    L --> J["Job Match<br/>+ job description"]
    L --> D["Progress Dashboard"]
```

### CV Studio

```mermaid
flowchart LR
    A["Upload PDF"] --> B["Preview pages"] --> C["Add text boxes"] --> D["Export a copy"]
```

CV Studio currently adds text boxes over the original PDF. It does not replace existing PDF text.

### Version comparison

```mermaid
flowchart LR
    O["Old resume"] --> C["Compare words"] --> N["New resume"] --> R["Added and removed"]
```

### AI request

```mermaid
flowchart TD
    B["AI button after a review"] --> K{"Own key saved?"}
    K -->|Yes| G["Google Gemini"]
    K -->|No| F["Vercel function<br/>shared key and rate limit"]
    F --> G
    G --> T["Show suggestions"]
```

### GitHub Analyzer

```mermaid
flowchart LR
    U["Username"] --> C{"Cached in last<br/>15 minutes?"}
    C -->|Yes| R["Profile, repositories, level"]
    C -->|No| A["GitHub public API"] --> R
```

## Privacy

- No account is needed. Resume text, versions and settings are stored in your browser.
- GitHub Analyzer sends the username to GitHub.
- If you use the AI button, your review prompt, which can include resume text, is sent to Google Gemini, directly with your own key or through this app's server.

```mermaid
flowchart TD
    H["Home /"] --> A["Resume Analyzer<br/>/analyzer"]
    H --> C["CV Studio<br/>/cv-studio"]
    H --> G["GitHub Analyzer<br/>/github"]
    H --> J["Job Match<br/>/job-match"]
    H --> V["Version Comparison<br/>/compare"]
    H --> D["Progress Dashboard<br/>/dashboard"]
    H --> S["Settings<br/>/settings"]
```

## Limits

- CV Studio **does not replace existing PDF text**. New text is drawn on top, and the old text stays in the file.
- Scanned PDFs are not read because OCR is not included. DOCX is not supported.
- Scores, job matches and GitHub levels are simple rule-based estimates, not ATS or hiring results.
- Google login and cloud sync are not available yet.

## Run locally

Requires Node.js 22.13 or later.

```bash
npm install
npm run dev
npm test
npm run build
```

## AI setup (optional)

Set these in your Vercel environment variables. Never commit them.

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Shared Gemini access |
| `UPSTASH_REDIS_REST_URL` | Durable rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Durable rate limiting |

## Built with

React, TypeScript, Vite, Tailwind CSS, PDF.js, pdf-lib and Vercel.

## Contributing

Open an issue or a pull request. Run the tests and build first.

## License

[MIT](LICENSE)
