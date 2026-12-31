# Project-Omni
Financial Intelligence Platform

## Open the dashboard
Open Omni.html in GitHub, download the raw file, then open that file in Chrome. It works offline except for the original PDF links. GitHub's code preview does not run HTML.

Start on Company. Choose among 20 metrics and tap a bar to inspect one quarter. Portfolio searches 30 properties, including selected major tenants. Filter by quarter-end or pro forma before comparing. Asset opens the selected property and Notes keeps research per property in this browser. Notes may be lost when files move or browser data is cleared. Keep permanent research separately.

## How it works
- app/data.js contains 30 profiles, quarterly series and seven sources.
- app/company.js handles the financial overview. app/app.js renders property views and calculates scenarios. app/style.css controls appearance.
- database/schema.sql is the planned history database. No database server, scheduled updates or external AI calls run in this version.
- docs/ROADMAP.md tracks the next work. AGENTS.md guides contributors.
- Run python build.py after edits to regenerate Omni.html. Run python tests/check.py with Python Playwright and its Chromium browser.

## Data dictionary
See docs/DATA.md for units and portfolio bases. The release test reconciles Q3 sales and pro forma area and store count.

## Release checks
Read [deployment instructions](docs/DEPLOY.md) before connecting Vercel. The production domain can be public. The only deployed file is public/index.html. It contains all dashboard code and snapshot data. No secrets or notes belong in this file.

Read [financial definitions](docs/DATA.md) before refreshing data. Run python build.py, node scripts/release.js and python tests/schema.py from the project root. The Node check rejects stale offline copies and runs smoke tests before producing the deployment folder. Browser checks are separate.
