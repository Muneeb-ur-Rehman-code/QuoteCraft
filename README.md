# QuoteCraft — Freelance Quote-to-PDF Generator

A browser-only web app for design freelancers to generate polished, branded PDF quotes in under 60 seconds.

## Files
```
quotecraft/
├── index.html   — App structure
├── style.css    — All styles
├── app.js       — Form logic & live preview sync
├── pdf.js       — PDF generation
└── README.md    — This file
```

## Features
- Fill a form → see live PDF preview
- Upload your logo
- Add/remove service line items (auto-calculated)
- Tax % and Discount % support
- 5 accent color themes
- One-click PDF download (A4, multi-page support)
- Mobile responsive

## Tech
- Pure HTML / CSS / Vanilla JS — no frameworks
- jsPDF (cdnjs.cloudflare.com)
- html2canvas (cdnjs.cloudflare.com)
- Google Fonts (Cormorant Garamond + Plus Jakarta Sans)

## No Backend Required
- No server, no database, no login
- All data stays in the browser session
- AppGild-hosted (Path A static bundle)

## AppGild Checklist
- [x] Mobile responsive
- [x] No console errors
- [x] Page loads under 3s
- [x] No tracking/analytics
- [x] No hardcoded secrets
- [x] Only allowlisted CDNs used
