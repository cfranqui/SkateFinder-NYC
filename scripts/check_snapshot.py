"""Run with Python 3. Verify data and saved ArcGIS settings without a network connection."""
import base64
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(name):
    return json.loads((ROOT / name).read_text(encoding="utf-8"))


def main():
    parks = load("docs/skateparks.geojson")["features"]
    assert len(parks) == len({p["properties"]["system"] for p in parks}) == 44
    assert Counter(p["properties"]["borough"] for p in parks) == {
        "X": 9, "Q": 10, "M": 4, "B": 19, "R": 2
    }
    for park in parks:
        assert park["geometry"]["type"] == "Point"
        lon, lat = park["geometry"]["coordinates"]
        assert -74.3 < lon < -73.65 and 40.45 < lat < 40.95
    config = load("arcgis/nearby.json")["values"]
    layer = load("arcgis/web-map.json")["operationalLayers"][0]
    assert config["lookupLayers"]["layers"][0]["id"] == layer["id"]
    assert config["searchUnits"] == "miles" and config["showDirections"]
    assert config["sliderRange"]["default"] == 5
    png = (ROOT / "docs/SkateFinder.png").read_bytes()
    symbol = layer["layerDefinition"]["drawingInfo"]["renderer"]["symbol"]
    assert base64.b64decode(symbol["imageData"]) == png
    hosted = load("arcgis/feature-layer.json")["layers"][0]
    pro = hosted["layerDefinition"]["drawingInfo"]["renderer"]["symbol"]
    marker = pro["symbol"]["symbolLayers"][0]["url"]
    assert base64.b64decode(marker.split(",")[1]) == png
    print("Verified 44 unique NYC parks, boroughs, location bounds, layer IDs and markers.")


if __name__ == "__main__":
    main()
