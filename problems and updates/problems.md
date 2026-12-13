# Problems overcome

## 2026-12-13 — PDF and pasted-text fidelity

- The first analyzer used a custom PDF stream scrape that could miss headings and embedded links.
- Pasted resume content could lose structure and retain encoded spaces such as `&#x20;`.
- The reviewer now uses PDF.js page text extraction, reads PDF link annotations, and normalizes pasted text while preserving headings and bullets.

## 2026-12-13 — Honest unsupported-file handling

- Scanned/image-only PDFs and DOCX files are not silently treated as reliable text.
- The README documents those limits and the UI reports unsupported formats clearly.
