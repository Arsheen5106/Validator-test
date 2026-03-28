# Validator — AI Recruiting Intelligence

An AI-powered platform for analysing job descriptions, scoring candidate CVs, comparing candidates, and generating LinkedIn sourcing strings. Built with React + Vite, powered by Claude (Anthropic).

---

## Features

| Module | Description |
|---|---|
| **Job Description Setup** | Paste any JD → extract intent, seniority, hiring signals, and build a weighted 100-point skill matrix |
| **Evaluate CV** | Score a candidate CV against a saved JD with depth-of-evidence inference, gap analysis, and a hiring recommendation |
| **Compare** | Select 2+ scored candidates and get a side-by-side panel report with final recommendation |
| **Pipeline** | Kanban board — move candidates through New → Shortlisted → On Hold → Rejected |
| **LinkedIn Sourcing** | Generate Boolean search strings and LinkedIn Recruiter filters from a saved JD analysis |
| **Admin** | User management, activity log, global score overview |
| **Guide** | Interactive step-by-step tutorial for new users |

---

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/Arsheen5106/Validator.git
cd Validator
npm install
npm run dev
```

### 2. Get an Anthropic API key

Visit [console.anthropic.com](https://console.anthropic.com) → API Keys → Create Key

### 3. Add your key in the app

Sign in → Settings → Paste your key → Save

Default admin credentials:
- Email: `admin@validator.ai`
- Password: `admin123`

> ⚠ Change the admin password after first login in a production deployment.

---

## Tech Stack

- **Frontend:** React 18 + Vite
- **Styling:** Pure CSS with clay morphism design system
- **AI:** Anthropic Claude API (claude-sonnet-4) with streaming
- **Storage:** Browser localStorage (all data stays client-side)
- **Auth:** Lightweight client-side auth (browser localStorage)

---

## File Structure

```
src/
├── App.jsx                  # Main router + sidebar shell
├── index.css                # Clay morphism theme (light)
├── lib/
│   ├── api.js               # Claude streaming API client
│   ├── auth.js              # Login / register / session
│   ├── prompts.js           # All 6 AI prompts + JD templates
│   └── storage.js           # localStorage helpers + export/import
├── components/
│   ├── Icon.jsx             # SVG icon library
│   └── UI.jsx               # Shared components (Button, Card, ScoreRing, etc.)
└── pages/
    ├── AuthPage.jsx          # Login + Register + Terms disclaimer
    ├── SetupJDPage.jsx       # JD analysis + skill matrix
    ├── EvaluateCVPage.jsx    # Multi-step CV evaluation workflow
    ├── ComparePage.jsx       # Candidate comparison + AI report
    ├── PipelinePage.jsx      # Kanban pipeline view
    ├── LinkedInPage.jsx      # LinkedIn sourcing builder
    ├── AdminPage.jsx         # User management + analytics
    ├── SettingsPage.jsx      # API key + data management
    └── GuidePage.jsx         # Interactive tutorial + FAQ
```

---

## Important Notes

### File Uploads
Only `.docx` files are accepted for CV uploads. PDF parsing loses critical formatting (bullet points, tables, columns become unreadable). For best results, paste CV text directly.

### Data Privacy
All data (JDs, CVs, evaluations, notes) is stored in your browser's localStorage. Nothing is sent to any server except Anthropic's API for generation. Export your data regularly from Settings → Export Backup.

### AI Disclaimer
All AI-generated outputs should be reviewed by a qualified human professional before being used in any hiring decision. Validator does not make hiring decisions — it assists humans in making them.

---

## Roadmap

- [ ] OpenAI / Gemini API support
- [ ] PDF text extraction (via server-side processing)
- [ ] Team workspaces (shared JDs + candidates)
- [ ] Email integration for sending questionnaires
- [ ] CSV export of candidate scores
- [ ] Interview question bank per candidate

---

## License

MIT
