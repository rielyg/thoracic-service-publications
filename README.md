# Thoracic Oncology Service Publications

Figures drawn from the publication and citation record of the Thoracic Oncology Service at Memorial Sloan Kettering. Each week a GitHub Action pulls every doctor's works from OpenAlex, renders four views, adds them to the archive, and publishes the site to GitHub Pages at https://rielyg.github.io/thoracic-service-publications/.

The site has a landing page (`index.html`) with a card for each view, a shared navigation bar (`nav.js`), an archive of every past week (`archive.html`, filterable by view), and a methods page (`methods.html`) that lists the service members with their OpenAlex profiles and describes retrieval, filters and counting rules. The member table reads `service.json`, so it follows `roster.json` automatically.

## Constellation

`site/constellation.html` draws the service as generative art.


- Each doctor is a spiral cluster. Cluster size scales with the citations of the papers shown.
- Each point is one of that doctor's most cited papers (60 per doctor by default). Point size scales with citations.
- Within a cluster, recent papers sit near the core and older papers trail out along the arms, so a long career makes a long spiral.
- A paper with two or more service doctors as authors sits in the cluster of the service member who led it: the first author if they are on the service, otherwise the last author, otherwise the service member listed earliest. Arcs join each doctor to their three most frequent coauthors on the service, with width scaled to the number of shared papers. Doctors who publish together are pulled toward each other by the layout.
- Color follows seniority by first publication year, from violet for the longest-publishing doctors through rose, coral and orange to gold for the newest.
- Rays mark papers that gained citations since the last weekly run, one ray per new citation. This layer starts after the second real run.
- Randomness: where each doctor sits is seeded by the roster, so it changes only when the roster changes. The whole sky rotates 7 degrees each week, and paper positions along the arms, the curve of each bridge and the background dust are seeded by the snapshot date. Any past image can be regenerated exactly.

The image carries no names. The interactive constellation page shows names, citation counts and shared papers on hover.

## Co-authorship Circos plot

`site/circos.html` draws a plain chord diagram of co-authorship among the same doctors. Each segment is one doctor, with length equal to their total co-authorships with other service members. Ribbon width is the number of papers a pair wrote together, counted across all of each doctor's OpenAlex works (the `pairs` matrix in `service.json`).

## All-papers treemap

`site/treemap.html` draws every paper by a service member in one rectangle, one box per paper with area proportional to citations, grouped by the service member who led it. Shade runs from dark (older) to light (recent) within each doctor's color. Add `?by=count` to give every paper the same size, sorted newest first. It reads `site/data/all_works.json`, written by the fetch.

## Images

Each week the workflow renders the four views (`constellation`, `circos`, `treemap`, `treemap-count`) with `scripts/render.mjs`. For each view, `site/images/VIEW/` holds `DATE.jpg` (compressed JPEG, about 0.5 MB) and `DATE-thumb.jpg` (640 px, used on the landing page and in the archive). `site/images/index.json` lists the dates available for each view. Images are stored as JPEG to keep the repository small, since every weekly image stays in git history.

## Roster

`roster.json` lists each doctor with one or more OpenAlex author IDs. Some people have their work split over two profiles (add both IDs), and some profiles are mixed with other people of the same name (marked `verify`). Works outside Life Sciences and Health Sciences are dropped, which removes most stray papers from mixed profiles. For a profile that still holds someone else's papers, add `"since": YEAR` to drop everything published before that year, or `"exclude": ["W..."]` to drop specific OpenAlex work IDs. The lasting fix is for the person to claim their OpenAlex profile and remove the wrong works, which corrects it at the source. To add, remove or correct someone, edit this file. The layout reshuffles when the roster changes.

## Layout

```
roster.json            doctors and OpenAlex author IDs
site/                  published to GitHub Pages
  index.html           landing page
  constellation.html   interactive constellation
  circos.html          co-authorship chord diagram
  treemap.html         all-papers treemap (?by=count for equal boxes)
  archive.html         all past weeks, every view
  methods.html         service members, data source, counting rules
  nav.js               shared navigation bar
  constellation.js     drawing code, shared by the page and the renderer
  vendor/              d3, seedrandom
  data/service.json    current data (top papers, co-authorship matrix)
  data/all_works.json  every paper, for the treemap
  images/VIEW/         weekly JPEGs and thumbnails
  images/index.json    dates available for each view
data/snapshots/        one citation-count snapshot per run
scripts/
  fetch_openalex.py    OpenAlex -> site/data/service.json
  make_demo_data.py    simulated data for previewing without OpenAlex
  render.mjs           headless Chromium -> PNG
.github/workflows/weekly.yml
```

## Running locally

```
python scripts/fetch_openalex.py        # or: python scripts/make_demo_data.py
npm install --no-save playwright && npx playwright install chromium
node scripts/render.mjs --view constellation --size 2400   # also: circos, treemap, treemap-count
python -m http.server -d site 8000      # then open http://localhost:8000
```

Add `?seed=anything` to the constellation page URL to see other random arrangements of the same week.
