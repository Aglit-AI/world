-- Authoring and export database. Use PRAGMA foreign_keys = ON for each writer.
PRAGMA foreign_keys=ON;
PRAGMA user_version=3;
CREATE TABLE source(id TEXT PRIMARY KEY, citation TEXT NOT NULL, url TEXT NOT NULL, terms TEXT NOT NULL) WITHOUT ROWID;
CREATE TABLE taxon(
 id TEXT PRIMARY KEY, scientific TEXT NOT NULL UNIQUE, kind TEXT NOT NULL CHECK(kind IN('plant','bird','animal')),
 class_name TEXT NOT NULL, family TEXT NOT NULL, order_name TEXT NOT NULL,
 evidence TEXT NOT NULL CHECK(evidence IN('nearby','range')), source_id TEXT NOT NULL REFERENCES source,
 traits_json TEXT NOT NULL, powo TEXT UNIQUE, ipni TEXT
) WITHOUT ROWID;
CREATE INDEX taxon_class ON taxon(class_name,family,scientific);
CREATE INDEX inventory ON taxon(evidence,scientific);
CREATE TABLE botanical_region(code TEXT PRIMARY KEY, name TEXT UNIQUE NOT NULL) WITHOUT ROWID;
CREATE TABLE native_range(
 region TEXT NOT NULL REFERENCES botanical_region, taxon TEXT NOT NULL REFERENCES taxon,
 source_id TEXT NOT NULL REFERENCES source, PRIMARY KEY(region,taxon)
) WITHOUT ROWID;
CREATE INDEX range_by_taxon ON native_range(taxon,region);
CREATE TABLE area(
 id TEXT PRIMARY KEY, label TEXT NOT NULL UNIQUE,
 lat REAL NOT NULL CHECK(lat BETWEEN -90 AND 90), lon REAL NOT NULL CHECK(lon BETWEEN -180 AND 180),
 radius_km REAL NOT NULL CHECK(radius_km>0), region TEXT REFERENCES botanical_region
) WITHOUT ROWID;
CREATE INDEX near_area ON area(lat,lon);
CREATE TABLE occurrence(
 area TEXT NOT NULL REFERENCES area, taxon TEXT NOT NULL REFERENCES taxon,
 reports INTEGER NOT NULL CHECK(reports>0), scope TEXT NOT NULL, place_id INTEGER,
 listing TEXT NOT NULL CHECK(listing IN('native','endemic')), snapshot TEXT NOT NULL,
 source_id TEXT NOT NULL REFERENCES source, PRIMARY KEY(area,taxon,snapshot)
) WITHOUT ROWID;
CREATE INDEX by_taxon ON occurrence(taxon,area,snapshot);
-- Locale and region are independent. A note may be global or have a named scope.
CREATE TABLE name(taxon TEXT NOT NULL REFERENCES taxon, locale TEXT NOT NULL, label TEXT NOT NULL,
 PRIMARY KEY(taxon,locale)) WITHOUT ROWID;
CREATE INDEX localized ON name(locale,label COLLATE NOCASE,taxon);
CREATE TABLE field_note(taxon TEXT NOT NULL REFERENCES taxon, locale TEXT NOT NULL, scope TEXT NOT NULL,
 identification TEXT NOT NULL, habitat TEXT NOT NULL, source_url TEXT NOT NULL, PRIMARY KEY(taxon,locale,scope)) WITHOUT ROWID;
-- Keep the raw survey label, including cultivars and hybrids without a species match.
CREATE TABLE specimen(
 id TEXT PRIMARY KEY, source_id TEXT NOT NULL REFERENCES source, taxon TEXT REFERENCES taxon,
 botanical TEXT NOT NULL, vernacular TEXT NOT NULL, site TEXT NOT NULL,
 lat_e6 INTEGER NOT NULL CHECK(lat_e6 BETWEEN -90000000 AND 90000000),
 lon_e6 INTEGER NOT NULL CHECK(lon_e6 BETWEEN -180000000 AND 180000000),
 cell TEXT NOT NULL, observed_on TEXT, uncertainty_m REAL CHECK(uncertainty_m>=0),
 height_m REAL CHECK(height_m>0), size_basis TEXT,
 access TEXT NOT NULL DEFAULT 'review' CHECK(access IN('review','public','restricted'))
) WITHOUT ROWID;
CREATE INDEX by_cell ON specimen(cell,access,taxon);
CREATE INDEX by_site ON specimen(site,botanical);
-- Optional individual models override the species. Pets never increase species counts.
CREATE TABLE individual(id TEXT PRIMARY KEY, taxon TEXT REFERENCES taxon, label TEXT,
 breed TEXT, height_m REAL CHECK(height_m>0), size_basis TEXT, art_key TEXT UNIQUE) WITHOUT ROWID;
CREATE TABLE model(
 taxon TEXT NOT NULL REFERENCES taxon, revision TEXT NOT NULL, lod INTEGER NOT NULL CHECK(lod BETWEEN 0 AND 3),
 method TEXT NOT NULL CHECK(method IN('illustration','survey','authored')),
 shape TEXT NOT NULL, width_m REAL NOT NULL CHECK(width_m>0), height_m REAL NOT NULL CHECK(height_m>0),
 depth_m REAL NOT NULL CHECK(depth_m>0), triangles INTEGER NOT NULL CHECK(triangles>0),
 digest TEXT NOT NULL, geometry BLOB NOT NULL, PRIMARY KEY(taxon,revision,lod)
) WITHOUT ROWID;
CREATE INDEX geometry_digest ON model(digest);
CREATE TABLE release(id TEXT PRIMARY KEY,snapshot TEXT NOT NULL, format_version INTEGER NOT NULL) WITHOUT ROWID;
CREATE TABLE chunk(
 release TEXT NOT NULL REFERENCES release, path TEXT NOT NULL, sha256 TEXT NOT NULL,
 bytes INTEGER NOT NULL CHECK(bytes>0), PRIMARY KEY(release,path)
) WITHOUT ROWID;
CREATE TABLE detail_page(
 release TEXT NOT NULL, taxon TEXT NOT NULL REFERENCES taxon, path TEXT NOT NULL, offset_in_page INTEGER NOT NULL,
 PRIMARY KEY(release,taxon), FOREIGN KEY(release,path) REFERENCES chunk(release,path)
) WITHOUT ROWID;
-- Regional checklist evidence cannot stand in for a research-grade observation count.
CREATE TABLE area_checklist(
 area TEXT NOT NULL REFERENCES area,taxon TEXT NOT NULL REFERENCES taxon,
 source_id TEXT NOT NULL REFERENCES source,PRIMARY KEY(area,taxon,source_id)
) WITHOUT ROWID;
CREATE INDEX checklists_by_species ON area_checklist(taxon,area);
-- Activity evidence is independent of sightings, models and player discoveries.
CREATE TABLE diel_evidence(
 taxon TEXT NOT NULL REFERENCES taxon, source_id TEXT NOT NULL REFERENCES source,
 pattern TEXT, day_count INTEGER, twilight_count INTEGER, night_count INTEGER,
 CHECK((pattern IS NOT NULL AND day_count IS NULL AND twilight_count IS NULL AND night_count IS NULL)
    OR (pattern IS NULL AND day_count IS NOT NULL AND twilight_count IS NOT NULL AND night_count IS NOT NULL
        AND min(day_count,twilight_count,night_count)>=0)),
 PRIMARY KEY(taxon,source_id)
) WITHOUT ROWID;
CREATE TABLE seasonal_count(
 area TEXT NOT NULL REFERENCES area, taxon TEXT NOT NULL REFERENCES taxon,
 source_id TEXT NOT NULL REFERENCES source, first_year INTEGER NOT NULL,
 last_year INTEGER NOT NULL CHECK(last_year>=first_year),
 start_month INTEGER NOT NULL CHECK(start_month BETWEEN 1 AND 12),
 span INTEGER NOT NULL CHECK(span IN(1,3)), reports INTEGER NOT NULL CHECK(reports>=0),
 PRIMARY KEY(area,taxon,source_id,first_year,last_year,span,start_month)
) WITHOUT ROWID;
CREATE INDEX season_by_taxon ON seasonal_count(taxon,area);
