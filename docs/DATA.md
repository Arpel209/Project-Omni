# Financial data contract

The initial sample is ten malls from Primaris Q3 2026 MD&A, pages 19–20 and 36. See app/data.js for the report and Toronto PDF links. Rows are positional and documented in README.md. The app reads the snapshot directly. The SQL design is for later historical imports.

## Review a new quarter
1. Record issuer, exact document link, filing date, retrieval date, reporting end, pages, currency, periods and restatements. Preserve earlier periods. Never switch only the dashboard date.
2. Resolve names to stable property IDs using location and dated ownership evidence. Separate land parcels and corporate owners. Quarantine ambiguous matches.
3. Verify reported units. NOI is millions of dollars, area thousands of square feet, CRU sales thousands of dollars, productivity dollars per square foot. Keep missing comparisons null. Zero is a real value. Percentage growth with missing or zero prior value is unavailable.
4. Compare sales periods ending August 31 separately from September 30 occupancy. Productivity uses same stores. Do not divide total CRU sales by total mall area. Southgate values are gross, St-Bruno NOI is estimated and Galeries includes outparcels and Méga Parc.
5. Value in millions = gross NOI in millions / (cap rate percent / 100). No land, debt or ownership adjustment. Dufferin Grove land is separate. Do not sum the sample into portfolio NAV.
6. The Suite 219 rent schedule uses a 2020 report and the approximate area from 2021. Verify execution and amendments before calling a scheduled amount collected. Round each result independently.
7. Compare old and new facts and any commentary before release. If a collector fails, retain the last verified date and show stale status. No automated collectors exist yet.
