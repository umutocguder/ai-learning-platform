<!-- Created by 11Hopem -->
# ai-learning-platform — Agent & Engineering Guidelines

## 1. Project Overview & Architecture
`ai-learning-platform` (11AI Academy) is a next-generation interactive AI learning hub and prompt engineering laboratory developed by 11Hopem.
- **Frontend**: Vanilla ES modules, high-velocity responsive cyber-obsidian design, zero heavy frontend framework bloat.
- **Engines**: Modular JavaScript (`src/lib/academyEngine.js`) covering LLM foundations, prompt evaluation, automated grading, certificate generation, and persistent progress.
- **Telemetry**: Rule 18 Cloud Firestore telemetry (`src/telemetry/firebaseLogger.js`) streaming to `hopem-software-cloud`Europe `eur3` non-blocking.
- **Backup**: Rule 17 automated cryptographic SHA-256 state ledger (`scripts/backupService.js`).

---
## 2. Strict 100% English Code Standard
- All source code, variable names, functions, classes, comments, tests, commits, and logs must be written in **100% ENGLISH**.
- Turkish is reserved exclusively for communication with Umut in chat.

---

## 3. Brand Standards
- Author is strictly **11Hopem** (`11Hopem`).
- Brand references redirect to **`https://11hopem.com`**.
- Never include "Software Ltd. Şti." in any file or label.
- Dedicated vector SVG logo at `assets/images/logo.svg` is 1:1 synchronized with `public/logo.svg`, `public/favicon.svg`, and `public/favicon.ico`.

---

## 4. Development & Testing Commands
```bash
# Run automated test suite 
npm test

# Run static analysis and lint checks 
npm run lint

# Take an autonomous cryptographic state backup 
npm run backup

# Build static output for deployment
npm run build

# Start local preview server
npm start
```

---

## 5. Branching & Git Conventions
- **`master`**: Production-ready code deployed to production.
- **`dev`**: Active feature development and integration.
- Standard Conventional Commits: `feat: ...`, `fix: ...`, `chore: ...`.

## Shared rules
Language, tests, signature, branches, commits, publishing and security follow the shared rules: read `/Users/umut/AGENTS.md` first.
Work on `dev`; `master` is only for shipped versions: `/Users/umut/ai-context/kurallar/git-ve-yayin.md`.
