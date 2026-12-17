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

## Privacy

- No account is needed. Resume text, versions and settings are stored in your browser.
- GitHub Analyzer sends the username to GitHub.
- If you use the AI button, your review prompt, which can include resume text, is sent to Google Gemini, directly with your own key or through this app's server.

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
