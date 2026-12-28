# SkateFinder NYC

<img src="docs/SkateFinder.png" width="80" alt="SkateFinder skateboard marker" align="right">

**[Open the live NYC skatepark map](https://mccgeography.maps.arcgis.com/apps/instant/nearby/index.html?appid=1fb86e19e7584616903a7db25f9df601)** · [Explore the 44 mapped points](docs/skateparks.geojson)

I’m Christopher Franqui, a skateboarder who loves making maps. I built SkateFinder NYC to answer a question I ask whenever I have my board with me. Where’s the closest place to skate?

Enter an address, choose **Use current location**, or click the map. SkateFinder starts with a five-mile radius. You can adjust it from 1 to 25 miles, check features such as ramps and ledges, and request directions to a park.

![SkateFinder directory with results for a simulated location in Howard Beach](preview.png)

## How the search works

The ArcGIS Nearby app sorts the parks by proximity. For example, a test search for Howard Beach returned nine parks within five miles. Robert Venable Skatepark appeared first at 1.61 miles. The driving route measured 2.5 miles. The nearest point by straight-line distance can take longer to reach by road.

The [NYC Parks SkateParks dataset](https://data.cityofnewyork.us/d/8knb-zsb6) provides boundaries. In ArcGIS Pro, I used **Feature To Point** with **Inside** selected to place one marker in each park. These points are approximate, so check your destination for the actual entrance. Blank amenity fields mean the source did not supply an answer.

| Borough | Points |
| --- | ---: |
| Brooklyn | 19 |
| Queens | 10 |
| Bronx | 9 |
| Manhattan | 4 |
| Staten Island | 2 |
| **Total** | **44** |

## What's here

- [ArcGIS Pro notebook](notebooks/SkateFinder_NYC.ipynb) recreates the marker and borough-count workflow from the working cells. [Python script](scripts/style_skateparks.py) applies the same styling without a notebook.
- [Skateboard PNG](docs/SkateFinder.png) is the exact icon used on the map. In Map Viewer, uploading the PNG directly made the symbol visible after the initial ArcGIS Pro style only showed in the legend.
- [Nearby configuration](arcgis/nearby.json), [web map](arcgis/web-map.json) and [feature layer settings](arcgis/feature-layer.json) capture the published settings, including the pop-ups and radius. The personal folder identifier was omitted.
- [Park locations](docs/skateparks.geojson) are a December 28, 2026 snapshot of the public point layer in longitude and latitude. Open in GitHub, ArcGIS Pro or QGIS.
- [Web directory](docs/) is a companion site for GitHub Pages. Search by name or feature, filter by borough and use your location to sort by distance. It reads the bundled points and computes distances in the browser. **Open ArcGIS map** launches the original app for address search. Directions links in the directory open Google Maps with the selected park coordinates.

## Run the directory

From the repository root, use Python 3 to run a local server.

```sh
python -m http.server 8000 --directory docs --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). Location access is optional. The directory works independently of the MCC ArcGIS account. The live map and directions links require external services.

For GitHub Pages, select **Settings → Pages → Deploy from a branch → main → /docs** and save. See [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Rebuild the ArcGIS map

1. Import the GeoJSON as points in ArcGIS Pro with **JSON To Features**. Alternatively, use the source polygons and generate points with **Feature To Point**. Check that the map has one point layer named NYC Skateparks with Single Symbol styling.
2. Save the project and run the notebook in ArcGIS Pro 3.x. Verify 44 points for this snapshot. A newer city export may differ.
3. Publish a hosted feature layer, leave editing disabled, and open it in Map Viewer. Upload the PNG as a picture marker. Restore the pop-up titles and visible fields from the layer settings.
4. Save the map, then create an Instant App using **Nearby**. Select the new layer, use miles and a search radius of 1–25 with a default of 5, enable directions, and choose **Drop Shadow + Gray**.
5. Test without signing in after you choose to share the three items publicly. Check the first search result, its listed amenities and the route.

The saved JSON files refer to the original ArcGIS items. A new ArcGIS deployment needs its own hosted services and item IDs. This repository preserves project data and configuration. Esri hosts the Nearby application software, geocoding, basemap and routing.

## Source and credits

NYC Department of Parks & Recreation via [NYC Open Data](https://data.cityofnewyork.us/d/8knb-zsb6) · [NYC Open Data terms](https://opendata.cityofnewyork.us/overview/#termsofuse) · [Public feature layer](https://www.arcgis.com/home/item.html?id=08a28062d8a94981a0d986523d642602) · [Web map](https://www.arcgis.com/home/item.html?id=397323707a6c445f8ffc04d0f0c3d535).

Source park names and identifiers are preserved. Two records are simply named “Skatepark,” so the directory adds the NYC Parks property code to distinguish them.
