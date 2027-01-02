# Project-Omni
Financial Intelligence Platform · 0.9
On desktop, the left navigation groups properties, markets and reference tools. On smaller screens, **More** opens the same groups below the primary tabs.
Use **Theme** in the header to switch among Meridian, Obsidian, Blueprint, Folio and Copper. Omni remembers the choice in this browser. Meridian uses a restrained teal workspace, Obsidian a compact dark terminal, Blueprint a light technical grid, Folio a serif newspaper layout, and Copper warm dark surfaces. Company opens with the latest material development, a milestone to watch when available, and issuer-source freshness. Open **News** for the reviewed timeline and recent property headlines, with filters for deals, financing and development. Headlines come from the latest collected snapshot, including when you open the dashboard offline.
The investor overview follows the material briefing for PMZ.UN. See indicated distribution yield, 2027 P/FFO, price versus reported NAV, AFFO payout and upcoming maturities. The price-based ratios use the saved close or a price you enter. TradingView displays a separate delayed TSX quote when hosted. Historical closes are under Filings, and the Company briefing below the overview covers earnings, leasing, mall performance and refinancing.
Radar screens external Canadian centres, separates seller evidence from fit, ranks leasing leads, maps known competitors, compares former Bay projects and tracks disclosure changes. Start with Radar → Acquisitions.
Open Insights to rank malls, stress tenant closures, model five-year returns, test acquisition terms and compare Canadian retail REITs. Assumptions reset on reload.
People links management, leasing and trustee bios to properties. Filings compares 19 quarters. Forecast models annual FFO through 2035. Search the 26 reviewed mall directories under Tenants and check directory coverage under Health.

[Open Omni](https://project-omni-ashy.vercel.app/) · [Operations](docs/OPERATIONS.md) · [Daily collection](../../actions/workflows/collect.yml)

Use Map for geographic comparisons, NAV for property revaluation scenarios, and Watch for the seven monitored feeds. The Reports history inside each Asset contains dated source links where available.

Asset → Dufferin Mall and Radar → Acquisitions → CF Market Mall include planning timelines, area profiles, site maps and dated leasing plans. Asset shows regional retail growth matched to the CRU reporting window. Forecast shows Government of Canada yields and implied spreads.

Open More → Floor plans to switch malls and levels, open original floor sheets or operator maps, and inspect stores. Search the whole mall or filter by floor, clickable unit or unknown floor. Dufferin Mall and CF Market Mall include clickable saved outlines for selected spaces.

## Open the dashboard
Open Omni.html in GitHub, download the raw file, then open that file in Chrome. It works offline except for the original PDF links. GitHub's code preview does not run HTML.

Start on Company. Choose among 20 metrics and tap a bar to inspect one quarter. Portfolio searches 30 properties, including selected major tenants. Filter by quarter-end or pro forma before comparing. Asset opens the selected property and Notes keeps research per property in this browser. Notes may be lost when files move or browser data is cleared. Keep permanent research separately.

## How it works
- app/data.js contains 30 profiles, quarterly series and a source register and monitoring data.
- app/company.js handles the financial overview. app/app.js renders property views and calculates scenarios. app/style.css controls appearance.
- database/omni.sqlite stores reviewed figures and source history. GitHub Actions handles scheduled collection. No live database server or model calls.
- docs/ROADMAP.md tracks the next work. AGENTS.md guides contributors.
- Run python scripts/history.py then python build.py after edits to regenerate Omni.html. Run python tests/check.py with Python Playwright and its Chromium browser.

## Data dictionary
See docs/DATA.md for units and portfolio bases. The release test reconciles Q3 sales and pro forma area and store count.

## Release checks
Read [deployment instructions](docs/DEPLOY.md) before connecting Vercel. The production domain can be public. The only deployed file is public/index.html. It contains all dashboard code and snapshot data. No secrets or notes belong in this file.

Read [financial definitions](docs/DATA.md) before refreshing data. Run python scripts/history.py then python build.py, node scripts/release.js and python tests/schema.py from the project root. The Node check rejects stale offline copies and runs smoke tests before producing the deployment folder. Browser checks are separate.

Market radar → Acquisitions compares mandate criteria, reported sales, regional conditions and portfolio overlap. Tap a shortlisted mall for its due diligence brief, possible buyers, dated thesis tracker and full or partial stake scenarios. The REIT scorecard is available on Company and under Insights → Peers.

People now supports searchable career histories and shared employers. Open an executive profile for historical compensation and ownership where disclosed.

Select **Explore all quarters** on the Company chart to open the full filing trend at the same observation. Use its quarter buttons to inspect the source or set either endpoint of the comparison. Peer bars reveal each REIT’s reporting basis, and Asset history shows source-linked observations. Radar underwriting shows how changing the assumed borrowing rate affects FFO per unit.

## Executive intelligence
Open Executive to switch across six role-oriented workspaces. Search the acquisition oracle, explore retailer footprints by region, compare financing proxies, see the 2027–29 issuer targets and 2030 trajectory, and investigate operational recovery, development and legal leads. The daily collector expands news coverage and freezes dated acquisition research rankings. See the data contract for interpretation and unresolved source gaps.

### Visual editions
The theme selector offers Meridian (teal portfolio workspace), Obsidian (compact dark terminal), Blueprint (light technical grid), Folio (print editorial) and Copper (warm dark surfaces). Selection persists locally; theme switches use a short native View Transition or a transform/opacity fallback, and respect reduced-motion preferences. Older stored theme names migrate automatically. No design dependencies or external fonts were added.
