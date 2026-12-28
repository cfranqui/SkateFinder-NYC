"""Apply the custom marker to one skatepark point layer in ArcGIS Pro 3.x."""
import arcpy, base64, io
from PIL import Image, ImageDraw

# Find the skatepark points, even with the notebook in focus.
project = arcpy.mp.ArcGISProject("CURRENT")
layers = [
    layer for m in project.listMaps() if m.mapType == "MAP"
    for layer in m.listLayers()
    if layer.isFeatureLayer and not layer.isBroken
    and "skatepark" in layer.name.lower().replace(" ", "")
    and arcpy.Describe(layer).shapeType == "Point"
]
if len(layers) != 1:
    raise ValueError(f"Found {len(layers)} skatepark point layers. No changes made.")

layer = layers[0]
if layer.symbology.renderer.type != "SimpleRenderer":
    raise ValueError("This layer needs Single Symbol styling.")

# Draw the skateboard in memory.
icon = Image.new("RGBA", (192, 192))
draw = ImageDraw.Draw(icon)
draw.ellipse((2, 2, 189, 189), fill="#10294C", outline="white", width=12)
deck = [(30, 99), (49, 110), (137, 71), (143, 49)]
draw.line(deck, fill="white", width=17)
for x, y in deck:
    draw.ellipse((x-8, y-8, x+8, y+8), fill="white")
for x, y in [(76, 134), (138, 106)]:
    draw.ellipse((x-15, y-15, x+15, y+15), fill="#FFAC41")

# Apply the icon to the existing layer.
png = io.BytesIO()
icon.save(png, "PNG")
marker = arcpy.cim.CreateCIMObjectFromClassName("CIMPictureMarker", "V3")
marker.enable = True
marker.size = 20
marker.scaleX = 1
marker.url = "data:image/png;base64," + base64.b64encode(png.getvalue()).decode()

style = layer.getDefinition("V3")
style.renderer.symbol.symbol.symbolLayers = [marker]
layer.setDefinition(style)
layer.name = "NYC Skateparks"
layer.visible = True
print("Done. Switch to your map to check the skateboard icons.")
