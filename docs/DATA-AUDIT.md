# Public evidence audit — 2027-01-01

Omni's public dataset has a wide property universe but uneven depth. This audit expands observations without changing acquisition scores or replacing reported issuer financials. All figures are snapshots, not a current title search.

| Coverage at review | Baseline | Added |
|---|---:|---:|
| External retail centres | 116 | 0 |
| Comparable census catchments | 0 | 63 (26 PMZ, 37 external) |
| External centres with reviewed marketing / court profiles | — | 33 |
| External centres with separately attributed ownership / management roles | — | 17 |
| Calgary exact-address assessment records | 0 | 4 |
| Calgary development permits since 2020 | 0 | 38 |
| Reviewed tenant directories | 26 | 0 |
| External centre historical area / coordinate coverage | 45 / 37 | 0 |
| PMZ historical property NOI observations | 10 | 0 |

## New sources and interpretation

* Statistics Canada 2021 Geographic Attribute File: [official download and description](https://www150.statcan.gc.ca/n1/en/catalogue/92-151-X). National sum checked against 36,991,981 population and 14,978,941 occupied private dwellings. The original ZIP was downloaded from its public archive mirror; URL and SHA-256 are retained in the snapshot. Whole dissemination areas are selected by representative point. Circles are cumulative; some sites use approximate coordinates and four have missing blocks. These are not drive-time or modern population estimates.
* Landlord leasing profiles from Oxford, Cadillac Fairview, Westcliff, Morguard and other public operator pages; applicant and receiver public court documents on Dixie Outlet Mall. Preserve each metric's source, date (null if unstated), scope and caveat. Operator-defined trade areas, footfall periods, GLA and sales definitions are not standardized. Do not silently merge or rank them. Ownership versus management versus receiver roles are separate.
* Calgary [assessment](https://data.calgary.ca/Government/Current-Year-Property-Assessments-Parcel-/4bsw-nn7w) and [permit](https://data.calgary.ca/Business-and-Economic-Activity/Development-Permits/6933-unw5) open data: four literal addresses. Assessments are statutory tax values, not fair values; one roll does not establish the extent of a mall. Permit applications are not building completion or a comprehensive property history. Use under the applicable City of Calgary open data terms.

## Next collection priorities

1. **Geocode remaining external assets** using official address pages and municipal maps; review coordinates manually before running census circles. Radius screens have better reach than title searches and cost nothing.
2. **Census demographics**: official 2021 Census Profile dissemination-area CSVs (population, occupied private households, age, median household income in 2020). Expand import beyond two pilots; validate coverage and do not average medians as if they were an exact regional median. A browser download of the official files, if accessible to Steven, is useful. Alternatively use permitted CensusMapper exports with source attribution. No account credential is necessary. Income and age are not yet available nationwide in Omni.
3. **Leasing PDFs and dated site plans**: prioritize large acquisition candidates and missing unit-level anchors; extract only public facts and source URLs. Verify currently marketed suites separately from openings and executed leases. A saved public PDF or screenshot with source URL/date is useful when downloads fail.
4. **Municipal planning and ownership**: validate canonical property addresses before extending municipal feeds to more cities. Use issuer announcements, public court orders and city application documents; distinguish title, management and beneficial ownership. Free ATIP or public search may be possible, but no paid land-title searches without approval.
5. **Financial evidence**: prioritize public statutory filings, investor-day decks, CMHC/Statistics Canada public data and genuinely public brokerage reports. Property-level rents, NOI and occupancy often remain undisclosed. Do not infer proprietary lease rolls or paid database results from missing coverage.
6. **Data user can supply:** source-linked public brochures, public report PDFs, and permitted export files. Avoid workplace documents, internal screenshots, passwords, session cookies, private broker account exports, licensed report dumps or material non-public information. A free login does not automatically grant permission to republish its output. No paid subscriptions are needed for the current implementation.

## Reproduce

Run `python scripts/catchments.py --gaf 2021_92-151_X.zip --retrieved YYYY-MM-DD` after reviewing locations. Run `python scripts/public_data.py` for municipal and market refreshes; municipal failures preserve the last successful data. Rebuild with `python scripts/history.py && python build.py`. The source register is database/publicData.json. Radar → Evidence compares census population and links dossiers; Health displays coverage. No score changes from these additions.

## Tavily primary-source follow-up — 2027-01-02

Tavily advanced search found candidate sources and advanced extraction confirmed original landlord, broker and venue pages. Added nine observation records across seven external centres (six newly covered), lifting coverage from 33 to 39. Separately added six ownership or leasing-role statements. The October 30, 2026 Cadillac Fairview and KingSett announcements corroborate the 50% non-managing stakes in Markville and Fairview Pointe Claire and the retained 50% managing interests. Leasing representatives at Place Vertu and Pickering are not assumed to own title. The two Rosemère GLA figures are intentionally separate; structured trade-area income fields have explicit scopes. The Bayshore KingSett profile extraction failed (404), so only the mall's own retailer count is added. No score, valuation, or source-of-truth financial input changed. Tavily is a discovery and verification aid, not a live data source embedded in Omni; the original pages are linked and no credentials are required.
