# Project-Omni
Financial Intelligence Platform

## Open the dashboard
Open Omni.html in GitHub, download the raw file, then open that file in Chrome. It works offline except for the original PDF links. GitHub's code preview does not run HTML.

Start on Dufferin Mall. Compare ranks ten properties, Sources opens the evidence and Research keeps notes per property in the current browser. Notes may be lost when files move or browser data is cleared. Keep permanent research separately.

## How it works
- app/data.js contains ten selected properties and three source links.
- app/app.js renders views and calculates scenarios. app/style.css controls appearance.
- database/schema.sql is the planned history database. No database server, scheduled updates or external AI calls run in this version.
- docs/ROADMAP.md tracks the next work. AGENTS.md guides contributors.
- Run python build.py after edits to regenerate Omni.html. Run python tests/check.py with Python Playwright and its Chromium browser.

## Data dictionary
Each row contains name, city, cash NOI in CAD millions, occupancy percent, GLA in thousands of ft², site coverage percent, then 2026 and 2025 pairs of CRU sales in CAD thousands and same-store productivity in CAD/ft². Null means unavailable. NOI covers the trailing year to September 30, 2026, except the St-Bruno forecast. Sales periods end August 31. See the report footnotes before comparing assets. Full property values cannot be summed as PMZ equity.

## Release checks
Read [deployment instructions](docs/DEPLOY.md) before connecting Vercel. The production domain can be public. The only deployed file is public/index.html. It contains all dashboard code and snapshot data. No secrets or notes belong in this file.

Read [financial definitions](docs/DATA.md) before refreshing data. Run python build.py, node scripts/release.js and python tests/schema.py from the project root. The Node check rejects stale offline copies and runs smoke tests before producing the deployment folder. Browser checks are separate.
