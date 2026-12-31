-- SQLite design for historical imports. The current dashboard reads app/data.js.
PRAGMA foreign_keys=ON;
CREATE TABLE company(id TEXT PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE property(id TEXT PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL);
CREATE TABLE document(id TEXT PRIMARY KEY, url TEXT NOT NULL, published TEXT, retrieved TEXT NOT NULL);
CREATE TABLE interest(company_id TEXT REFERENCES company, property_id TEXT REFERENCES property,
 valid_from TEXT, valid_to TEXT, fraction REAL CHECK(fraction BETWEEN 0 AND 1),
 source TEXT NOT NULL REFERENCES document, PRIMARY KEY(company_id,property_id,valid_from));
CREATE TABLE observation(id INTEGER PRIMARY KEY, property_id TEXT NOT NULL REFERENCES property,
 metric TEXT NOT NULL, period_start TEXT, period_end TEXT NOT NULL, value NUMERIC NOT NULL,
 unit TEXT NOT NULL, basis TEXT NOT NULL, source TEXT NOT NULL REFERENCES document,
 locator TEXT NOT NULL, evidence TEXT CHECK(evidence IN ('reported','forecast','derived')) NOT NULL,
 supersedes INTEGER REFERENCES observation);
