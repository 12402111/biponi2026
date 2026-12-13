# Bangladesh crop map geography

- District and local polygons: geoBoundaries gbOpen Bangladesh ADM2 and ADM3, boundary year 2020; Bangladesh Bureau of Statistics / OCHA ROAP, CC BY 4.0. https://www.geoboundaries.org/countryDownloads.html
- Dataset snapshot: `1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc`.
- Bangla administrative names and union catalogue: https://github.com/nuhil/bangladesh-geocode (MIT).
- Polygon coordinates are simplified and projected to a fixed SVG coordinate system. Local parents are assigned by maximum polygon overlap. Names are matched within the parent district; unmatched boundaries have an explicitly numbered area label, not an invented upazila name.
- There are no verified union/village polygons. Those selectors filter explicitly supplied listing names only; they do not subdivide the geographic map or infer village yields.
- Crop yield figures are deterministic illustrative demo values, not figures from these geographic datasets. No land area or soil measurements exist in the marketplace.

## Owner-provided model exports

- `public/data/price_forecasts.json` is an unchanged copy of the synced `public/price_forecasts (1).json`: 206 rows across eight crops. The Price Advisor fetches this canonical path; replace it with a fresh export to update forecasts. Displayed ranges use the exported percentages and the optional local price, not a new model run.
- Markets, sources, signals and reference dates are retained from the export. Chickpea is an AgriPriceBD national ensemble forecast in this file, not an RTFP regional crop. Paddy has no Market Average row; wheat and lentils do.
- `public/data/crop_recommendations.json` is the owner's uploaded December planting export, covering 12 Bogura upazilas. All `recommended` arrays are empty; candidate crops require prices. Weather is a saved snapshot, not live weather. Costs are placeholders, and district-trained yields are not validated at upazila level. The UI does not fabricate rankings or infer soil suitability.