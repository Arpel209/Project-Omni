# Financial data contract

The September 30, 2026 universe is 29 reported properties. The investor deck pp. 44–46 includes Upper Canada and excludes Grant Park and Cataraqui on a pro forma basis. Its 28 assets cover 15,021,089 ft² at share and 3,640 stores. The union of both lists has 30 unique IDs. Never sum this union as current holdings.

app/data.js includes asset IDs, share and occupancy in percent, area in ft² at share, loan in CAD thousands, gross NOI in CAD millions and sales arrays [2026 CRU sales, productivity, 2025 CRU sales, productivity]. Use the Q3 report p. 36 sales table over conflicting extracted presentation cells. Upper Canada uses the rounded presentation row. Tenants are examples, not current occupancy verification. Missing fields on the two sales candidates reflect their exclusion from the presentation. Other properties never inherit adjacent malls' sales. Transaction status is dated to available disclosures, not inferred from scheduled closing dates.

series uses internal row keys linked to metrics in company.js. Source is MD&A §11 p. 80, oldest first, Q4 2024 through Q3 2026. M divides CAD thousands by 1,000 for display. Lowercase m means values already in millions. The snapshot has no live quotes or automated retrieval.

## Review a new quarter
1. Record issuer, exact document link, filing date, retrieval date, reporting end, pages, currency, periods and restatements. Preserve earlier periods. Never switch only the dashboard date.
2. Resolve names to stable property IDs using location and dated ownership evidence. Separate land parcels and corporate owners. Quarantine ambiguous matches.
3. Verify reported units. NOI is millions of dollars, area thousands of square feet, CRU sales thousands of dollars, productivity dollars per square foot. Keep missing comparisons null. Zero is a real value. Percentage growth with missing or zero prior value is unavailable.
4. Compare sales periods ending August 31 separately from September 30 occupancy. Productivity uses same stores. Do not divide total CRU sales by total mall area. Southgate values are gross, St-Bruno NOI is estimated and Galeries includes outparcels and Méga Parc.
5. Value in millions = gross NOI in millions / (cap rate percent / 100). No land, debt or ownership adjustment. Dufferin Grove land is separate. Do not sum the sample into portfolio NAV.
6. The Suite 219 rent schedule uses a 2020 report and the approximate area from 2021. Verify execution and amendments before calling a scheduled amount collected. Round each result independently.
7. Compare old and new facts and any commentary before release. If a collector fails, retain the last verified date and show stale status. Consult docs/OPERATIONS.md for the monitored sources.


## Research layer
app/intel.js stores 11 historical quarterly values for each of the 20 company measures in the same units as series. Source tables are in database/reports.json, 2023Q4 PDF page 83 and 2024Q4 page 96. Q4 2024 onward uses the Q3 2026 table. Keep overlapping quarters for reconciliation only. Pages are one-based and keyword hits are navigation aids. Public professional summaries were reviewed in December 2026 against the management_team, leasing_team and trustees pages linked in People. Property links denote mentions in those bios.

Forecast is illustrative. Start from published 2027 guidance, price only the identified 2028–30 debt buckets, and roll incremental NOI and changes in interest into FFO. Presets beyond guidance are user-editable assumptions. Unit dilution is separate from operational changes. The Q4 guidance check uses a rounded quarterly sum.

## December 2026 tenant census
database/rosters.json stores each property ID, public directory URL and reviewed listing names. The two MallFinder lists are secondary sources, including the Lansdowne Sephora listing corroborated by https://www.sephora.com/happening/stores/lansdowne-place. Check the operator page before replacing these. Refresh by reviewing each source, updating the file and date, then regenerate data and run the build checks. Do not silently substitute daily sitemap slugs. Keep raw names so the reviewed alias rules in app/tenants.js remain auditable. A count means distinct malls with a qualifying name match. It does not measure legal tenants, physical units, ownership-adjusted units, signed leases or rent. Multiple banners can be operated by the same parent. Combined brands and kiosks can require manual reconciliation.

## Research desk, 0.6
app/insights.js keys properties to 24 Statistics Canada metropolitan areas and agglomerations. Use table 17-10-0148-01, total gender and all ages, July 2024 and 2025 population, and table 11-10-0008-01, both sexes, all ages, median total income for 2022 and 2023. Join by the three-digit area code (combined Ottawa–Gatineau), keeping comparisons within each table because their geography vintages differ. These are regional proxies. They do not estimate catchment demographics.

Research links accompany quoted peer growth measures and historical Cadillac Fairview property sheets. Refresh these as dated groups. Sale availability, title, debt and seller incentives are outside those sheets. Underwriting defaults are hypothetical. Proxy FFO ignores deal costs. GDP, tax, distribution growth, reinvestment, and changing ownership are outside the five-year model. The floor and ceiling presets follow the Forecast module. Scenario weights are subjective.

The reviewed brand list drives the full tracked-mall stress model regardless of any Tenants filters. Compare brand sets by intersection over union. Stress loss uses a single site per matched mall multiplied by ownership and assumed annual NOI and duration. The legal name screen uses partial title matches with a minimum length of five normalized characters. Review every match manually. Feed history excludes initial baselines from the daily count. The count starts at the prior UTC calendar date and may be truncated by the 150-event window.

## Radar evidence, 31 December 2026
database/competition.json is a reviewed external directory snapshot. Each row has MallFinder slug, label, historical area, legacy owner or manager, optional latitude and longitude, source and indexes into names. Names derive from public MallFinder provincial store sitemap URLs. Verify each lead against the mall before using it. Directory counts include services and stale pages. The 116 retail properties include outlets and plazas, not just enclosed malls. Initial areas and location facts use the linked Wikipedia articles and List of largest shopping centres in Canada, Wikipedia contributors, CC BY-SA 4.0, with labels normalized and selected figures replaced from linked issuer factsheets. Do not use historical owner fields as proof of title. Read the dated evidence in app/radar.js first. The earlier CF Fairview Park, CF Polo Park and CF Market Mall examples in Insights use historical marketing sheets. Check Radar for newer ownership developments.

Model weights describe a subjective research order. Missing data reduces coverage. The default full interest model uses $25 NOI per foot, 7% cap, 60% debt and a $22.20 issue price. Replace these assumptions before interpreting a result. No public bid, financing terms, independent appraisal or sale probability is implied. The volume and location of malls, not raw store URL counts, drive the leasing comparison. Signal dates include first observed and published. The signal collector keeps up to eight headlines per property, with titles escaped at render time. Screen keyword shifts in context of report type, extraction quality and source notes.

The Company briefing is scoped to Q3 2026. Weighted average diluted units of 141.512M and 128.224M come from the Q3 report, PDF page 64. Update these, guidance, labels and the debt maturity schedule when advancing the reviewed period. Q4 guidance thresholds subtract the sum of the three reported quarterly FFO per-unit figures. They are approximate because quarterly denominators change. Issuer headlines refresh separately.

### Strategy review, 31 December 2026

app/strategy.js links eight property reviews by stable directory ID to leasing sources and five completed benchmarks to Primaris Q3 2026 slide 9. Check each sales period before refreshing. The threshold applies to annual CRU volume. Never multiply productivity by gross space. The priority score remains independent of these screens.

Regional crosswalks use StatsCan 2021 CMA/CA codes. Table 17-10-0148-01 uses July total population, both years. Table 14-10-0467 uses November 2026 three-month estimates in thousands, total employed and three largest published industries excluding aggregates. Regional shares and directory similarity are context only. Recheck boundary assignments and recompute industry leaders on refresh. Local ranks exclude PMZ and centres without area. tests/smoke.js checks coverage, missing observations and the sales comparison.

### Professional histories · December 2026

app/careers.js keys reviewed public career milestones to the names in app/intel.js. Keep those keys synchronized. Use team profiles for responsibilities, the 2026 circular PDF pages 13–18 and 50–54 for governance and executive roles, and linked supplementary issuer sources. Retain dates only where stated. Shared employers reflect named organizations in the career records, without assumptions about coincident employment. Check ambiguous names manually.

For the five named officers, compensation in CAD follows PDF page 67 in descending years from 2025 through 2023. Include annual bonus, salary, unit awards and pension. For the five independent trustees, use 2025 compensation on PDF page 32. Ownership multiples on pages 34 and 78 include eligible incentives as of March 5, 2026. Keep these snapshots separate from live prices and insider feeds. Tests check all 30 career records, search, missing compensation, trustee totals and both screen widths.


### Acquisition briefs and REIT scorecard

The Company scorecard and Insights → Peers use the same Q3 2026 peer snapshot in app/insights.js. Keep each occupancy scope and FFO definition with its value and source. The Primaris trend aligns September quarters. Its P/FFO is the 30 September 2026 close divided by the midpoint of 2026 guidance, while the payout ratio uses reported quarterly FFO. Peer valuation, U.S. operating figures and longer peer series require aligned sources before adding values.

app/strategy.js keys briefs and thesis history to external property IDs from the December 2026 review. Add new dated observations with their property-specific source link and retain existing entries. Buyer precedents are hypotheses. A nearby land offering does not establish a mall sale. The Radar calculator applies the selected stake to gross area and uses the existing illustrative NOI and funding model. It assumes pro rata income and value, with new equity units for consideration beyond debt. Keep deal costs, capital obligations and control discounts separate from reported figures.

## Public property and market data

`database/publicData.json` records reviewed entries keyed by the existing Primaris asset ID or Radar directory ID. Dufferin and CF Market Mall have municipal planning milestones, site diagrams and dated leasing-plan extracts. Municipal event dates represent the specific action recorded by the source. Site diagrams are simplified traces of dated plans. City parcel-layer links provide a lookup route. Never use an open map as a land survey, parcel-title search or lien search. Site and leasing-plan entries preserve their original dates. Compare labels by suite and level only. A new label or floor area in a marketing plan does not verify occupancy, subdivision, rent or lease execution.

Forecast uses Bank of Canada daily Government of Canada benchmark yields V39053 (five years) and V39055 (ten years). The benchmark selector changes the displayed spread, calculated as (assumed borrowing rate − benchmark yield) × 100 basis points. It does not change the model rate. The reviewed December 30, 2026 rates are 3.40% and 3.72%, respectively.

For retail growth use Statistics Canada 20-10-0056-01, total retail trade, seasonally adjusted nominal sales. Match the 12 months ending August 2026 and August 2025 to the Q3 CRU sample, with Upper Canada's different acquisition reporting window excluded from the CRU comparison. Calculate growth from the sum of each 12-month period. Display single-month August year-over-year growth separately. The reviewed seed uses the rounded releases linked under the benchmark. For example, Ontario sums to $324,801M and $314,559M, or 3.26% growth. Future refreshes use the full-precision CSV in a single vintage. CMA and provincial coverage depend on the source table. Retail trade includes categories outside the CRU sample.

The 2021 Census import joins the Geographic Attribute File dissemination-area representative points to Census Profile observations by DGUID. The 3 km and 5 km estimates include whole areas whose representative points fall inside each straight-line circle. These are approximations, and the circles are cumulative. The income indicator is an average of area median incomes, weighted by private-household counts. Show the fraction of households represented. Keep age or income unavailable when the required denominator is missing. Dufferin's separate issuer trade-area figures and CF Market Mall’s Varsity community figures use their respective published boundaries.

## Mall floor plans

`database/floorPlans.json` is keyed to stable asset or Radar mall IDs. Operator map URLs point to the mall’s public map route. A floor record links to the exact source page and includes the plan date where verified. Several floor controls can point to a common sheet that shows multiple levels. A source titled as a proposal is historical proposed space. Preserve distinct dates between levels when the landlord published them separately.

A unit row stores the suite code, tenant or space label from the plan, published square feet or null, use as displayed in Omni, and optional simplified polygon points. Polygons use the floor sheet's own drawing orientation and are illustrative. Empty coordinates mean an indexed unit without a verified outline. Keep the historical plan label independent of the reviewed directory listing and operator phone. A unit number can recur on multiple floors. Treat the published area as reported on the specific sheet and check for whole-lease totals or duplicate floors before using it in an analysis. Directory-only stores have no assigned floor or area. Public contact details are sourced separately from the mall directory.

### Investor overview

The Company yield uses the reported quarterly distribution per unit annualized and increased by the 5.7% announced with Q3 2026 results. The annual amount is rounded to $0.93 before dividing by the price. Price-based metrics use the dated saved close or a browser-session price entry. The delayed quote widget is separate. Forward P/FFO uses the midpoint of FY2027 diluted FFO guidance. The quarterly distribution-to-AFFO ratio divides reported per-unit values for the same quarter. The 2027–29 maturity total uses the September debt schedule and excludes 2030 and later maturities.

The Floor plans inspector combines sourced suite records with reviewed directory snapshots and public operator sitemap listings already collected by Omni. Sitemap names are derived from URLs. The view strips known operator mall prefixes before matching names, and preserves the listing link and unknown floor status. Archived suites use their own plan date and source. The original published plan opens by default where an embedded sheet can be shown, with linked operator maps and locally traced outlines available as separate views.

## Executive layer
October 7, 2026 Investor Day issuer release specifies 2027–29 outlook targets: 96% in-place occupancy, annual average same-property cash NOI growth 3–5%, dispositions >$500M and capex >$300M across the period, annual average FFO/unit and distribution growth 4–8%, FFO payout 45–50%, and average net debt / adjusted EBITDA 5–6×. Q3 reference metrics are prior-period baselines, not target-period progress. 2030 projection extends the 4–8% band beyond issuer outlook, compounding the 2027 guidance endpoints.

Recovery opportunity = disclosed gross trailing NOI × ownership × (96 / in-place occupancy − 1) where below 96%, excluding announced exits and Upper Canada's separate snapshot. Linear proxy ignores fixed expenses, lease economics, timing and capital; missing NOI is unavailable. Value sensitivity divides the proxy by selected cap rate. Uncovered acreage at share = acres at share × (1 − site coverage), not legal or buildable land.

Acquisition screen counts four independent known fields: annual CRU >$100M, trade area >200k, regional population growth, and enclosed-format name/area proxy. Unknown is distinct from a failed criterion. Reviewed seller evidence scores are subjective, not probabilities. Ranking sorts seller score, mandate passes, coverage and existing fit; news matches do not change the reviewed evidence. National retailer footprint counts normalized directory matches, not all physical Canadian stores. Capital comparisons use FFO yield, hypothetical refinancing rate (5-year government yield + 160bp scenario spread), and current NAV model cap rate; these are different economic concepts. No project return without reviewed economics.

## Expanded public evidence (2027-01-01)

See [public evidence audit](DATA-AUDIT.md) for coverage, collection priorities and conditions. `populationRadius` stores 2021 cumulative census circles, independent of the richer pilot `radius` profiles; `marketProfiles` and `ownershipEvidence` retain independent source-dated observations. `municipal` stores exact-address assessments and permits with refresh status. These fields do not modify acquisition scores or issuer financials.

## Optional licensed market feed
`database/marketFeed.json` contains authorized TMX quotes for five explicitly named retail REITs, adjusted PMZ historical closing prices, filing metadata and announcement headlines. Each capability retains its own observation timestamp; dates and source URLs are validated. In the default public distribution the feed is empty until a publication right is confirmed. No private data, full articles, insider records or keys belong in this file. `publicData.bonds.twoYear` contains date/value pairs from the Bank of Canada (unmodified percentages). The existing date/5-year/10-year row format is retained for compatibility.
