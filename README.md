# CDNFoundry website

The project's home page at <https://cdnfoundry.github.io/>, served by GitHub Pages from the repository root.

- `index.html`: the home page. Every fact on it comes from the CDNFoundry README and documentation; link to the
  documentation instead of copying long explanations.
- `404.html`: the not-found page, pointing back to the home page and the documentation.
- `site.css`: styles. Colors, radius and type follow the CDNFoundry design tokens used by the panels and the
  documentation (`core/resources/css/filament/shared/theme.css` in the main repository). Each token holds its light and
  dark value with `light-dark()`.
- `site.js`: the light and dark theme switch, the tabs in "How it works" and "How it compares", and the copy button
  for the install commands. Without it every tab panel is shown in turn and the commands stay selectable.
- Search: the page carries one JSON-LD graph (organization, website, software application, source code, and the FAQ).
  Keep the FAQ structured data identical to the visible Questions section. `llms.txt` is a short summary for language
  models; keep its facts in step with the page. `robots.txt` allows search and AI crawlers.
- Comparison facts come from the documentation page *CDNFoundry compared with other CDNs*; vendor rows were last
  checked on 11 December 2026.
- `fonts/`: Inter with optical sizing (one variable file for weight and size), the same typeface as the panels, under
  the SIL Open Font License (`fonts/LICENSE-Inter.txt`).
- `season/`: decoration for a few days of the year. Copied from `core/resources/season/` in the main repository; copy it
  again when that folder changes.
- `favicon.svg`, `logo.png`: the F mark. Keep them identical to the mark in the CDNFoundry repository.
- `sitemap.xml`: a sitemap index naming `sitemap-home.xml` (this page and its screenshots) and the documentation
  site's own sitemap, so one submission in Search Console covers both. `robots.txt` points to it.
- `googlea6faeff50c227aa6.html`: the Google Search Console ownership file. Keep it, or the property loses
  verification.
- Analytics: both pages load the Google Tag Manager container `GTM-TVX88M45` in `<head>`. Tags, triggers and any
  Google Analytics property are managed in Tag Manager, not in this repository.
- `screenshots/light/` and `screenshots/dark/`: copies of the documentation captures this page shows (panels, Grafana
  NOC wall, Fleet rolling upgrade). They come from the capture specs in the main repository, never from edits by hand;
  copy them again from `docs/public/screenshots/` when those captures change.

Preview locally with `python3 -m http.server 8000` and open <http://127.0.0.1:8000/>.

Contact: <cdnfoundry@gmail.com>
