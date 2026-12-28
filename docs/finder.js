"use strict";
const get = id => document.getElementById(id);
const boroughs = {X:"Bronx", B:"Brooklyn", M:"Manhattan", Q:"Queens", R:"Staten Island"};
for (const [code,name] of Object.entries(boroughs)) get("borough").add(new Option(name,code));
let parks = [], origin = null, attempt = 0;
const initialNote = get("note").textContent;

// GeoJSON uses longitude first. Use the haversine formula for great-circle miles.
function distance([x,y], [lon,lat]) {
  const r = Math.PI/180;
  const a = Math.sin((lat-y)*r/2)**2 +
    Math.cos(y*r)*Math.cos(lat*r)*Math.sin((lon-x)*r/2)**2;
  return 3958.76 * 2 * Math.asin(Math.sqrt(Math.min(1,a)));
}
const element = (tag,text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
};
function render() {
  const query = get("search").value.trim().toLowerCase();
  const filter = get("borough").value;
  const matches = parks.filter(p => (!filter || p.code===filter) && p.terms.includes(query))
    .map(p => ({...p, miles:origin ? distance(origin,p.xy) : 0}))
    .sort((a,b) => a.miles-b.miles || a.title.localeCompare(b.title));
  get("count").textContent = matches.length+" park"+(matches.length===1?"":"s")+
    (origin ? " · nearest first" : "");
  get("parks").replaceChildren();
  if (!matches.length) get("parks").append(element("p","Try another park, feature or borough."));
  for (const p of matches) {
    const card = document.createElement("article");
    const line = element("div",boroughs[p.code]);
    line.className = "topline";
    if (origin) line.append(element("b",p.miles.toFixed(2)+" mi"));
    card.append(line,element("h3",p.title));
    if (p.details) card.append(element("p",p.details));
    const [lon,lat] = p.xy;
    const link = element("a","Directions in Google Maps ↗");
    link.href = "https://www.google.com/maps/dir/?api=1&destination="+lat+"%2C"+lon;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.append(link);
    get("parks").append(card);
  }
}
function locate() {
  const id = ++attempt;
  const fail = () => {
    if (id !== attempt) return;
    get("note").textContent = "Location unavailable. Allow location access on HTTPS or browse by borough.";
    get("locate").disabled = false;
  };
  if (!navigator.geolocation) return fail();
  get("locate").disabled = true;
  get("note").textContent = "Finding your location…";
  navigator.geolocation.getCurrentPosition(({coords}) => {
    if (id !== attempt) return;
    origin = [coords.longitude,coords.latitude];
    get("locate").disabled = false;
    get("note").textContent = "Straight-line miles to each park. Entrances and travel distances may vary.";
    render();
  }, fail, {timeout:12000,maximumAge:60000});
}
async function start() {
  const response = await fetch("skateparks.geojson");
  if (!response.ok) throw Error("Park data unavailable");
  const data = await response.json();
  parks = data.features.map(({geometry,properties:p})=>{
    const title = p.name==="Skatepark" ? "Skatepark · "+p.gispropnum : p.name;
    const details = [p.features_1,p.features_2,p.features_3,p.park_surfa,
      p.bmx_permit==="Yes" ? "BMX permitted" : ""].filter(Boolean).join(" · ");
    return {code:p.borough, title, details, xy:geometry.coordinates,
      terms:[title,details,boroughs[p.borough],p.system].join(" ").toLowerCase()};
  });
  get("search").oninput = render;
  get("borough").onchange = render;
  get("locate").onclick = locate;
  get("reset").onclick = () => {
    ++attempt;
    origin = null;
    get("search").value = get("borough").value = "";
    get("note").textContent = initialNote;
    get("locate").disabled = false;
    render();
  };
  render();
}
start().catch(()=>{get("count").textContent="Park list unavailable. Open the ArcGIS map above.";});
