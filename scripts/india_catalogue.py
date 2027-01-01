"""Generate the one-time Indian reference catalogue migration from tco-india.
Run at repo root. See README for snapshot provenance. Never change a deployed migration.
"""
import json
import re
from pathlib import Path

import duckdb

years = {name.lower(): (year, link) for name, year, link in
         json.loads(Path("scripts/india-launches.json").read_text(encoding="utf-8-sig"))}
rows = {}
brand_names = {"maruti":"Maruti Suzuki", "bmw":"BMW", "byd":"BYD", "mg":"MG",
               "pmv":"PMV", "mini":"MINI", "vinfast":"VinFast", "mclaren":"McLaren"}
def add(key, **car):
    assert key not in rows, key
    assert car["brand"] and car["model"] and car["variant"] and car["source"].startswith("https://")
    rows[key] = car

for code, model, variant, fuel, gearbox, cc, features, url, central in duckdb.sql("""
    SELECT m.brand_slug,m.name,v.name,v.fuel_type_name,v.transmission_name,v.engine_cc,
           v.key_features,v.url,v.central_id
    FROM '.wrangler/catalog/variants.parquet' v
    JOIN '.wrangler/catalog/models.parquet' m ON v.model_source_id=m.source_id
    WHERE v.source='cardekho' ORDER BY m.brand_slug,m.name,v.name
""").fetchall():
    brand = brand_names.get(code,code.title())
    if code == "land rover":
        variant = variant.removeprefix("Land Rover").strip()
    name = brand+" "+model
    info = {}
    if name.lower() in years:
        info["modelLaunch"],info["launchSource"]=years[name.lower()]
    if cc:
        info["engineCC"]=cc
    add("in-cd-"+str(central),brand=brand,model=model,variant=variant.strip(),fuel=fuel,
        transmission=gearbox,features=list(dict.fromkeys(s.strip() for s in features if s.strip())),
        source="https://www.cardekho.com"+url,**info)

assert len(rows)==2047
ford = "https://www.india.ford.com/about-ford/media/newsroom/"
def release(model, year, fuel, gearbox, trims, engine, equipment, ref):
    for trim in trims.split("|"):
        variant = trim+" "+engine+" "+("AT" if gearbox=="Automatic" else "MT")
        key = re.sub("[^a-z0-9]+","-",f"in-ford-{model}-{year}-{fuel}-{variant}".lower().replace("+"," plus "))
        add(key,brand="Ford",model=model,variant=variant,releaseYear=year,fuel=fuel,
            transmission=gearbox,features=equipment,source=ford+ref)

for fuel,gear,trims in [
    ("Petrol","Manual","Ambiente|Trend|Titanium"),
    ("Petrol","Automatic","Trend+|Titanium+"),
    ("Diesel","Manual","Ambiente|Trend|Trend+|Titanium|Titanium+")]:
    release("EcoSport",2017,fuel,gear,trims,"1.5L",
            ["Dual front airbags","ABS","6-speed automatic" if gear=="Automatic" else "5-speed manual"],
            "2017/Ford-India-Introduces-New-EcoSport/")
for model in ["Figo","Freestyle","Aspire"]:
    for fuel in ["Diesel","Petrol"]:
        trims = ("Ambiente|" if fuel=="Petrol" else "")+"Trend|Titanium|"
        trims += "Titanium Blu" if model=="Figo" else "Titanium+"
        release(model,2020,fuel,"Manual",trims,"1.5L" if fuel=="Diesel" else "1.2L",
                ["BS VI","5-speed manual","FordPass hardware at launch"],
                "2020/figo-freestyle-aspire/")
release("Endeavour",2020,"Diesel","Automatic","Titanium 4x2|Titanium+ 4x2|Titanium+ 4x4",
        "2.0L",["EcoBlue diesel","10-speed SelectShift","BS VI"],
        "2020/2020-ford-endeavour-Arrives-in-bs-vi/")

refs = [
  "https://www.volkswagen.co.in/en/discover-volkswagen/news/archives/volkswagen-india-announces-prices-of-the-bs6-polo-and-vento.html",
  "https://www.autocarindia.com/car-news/mahindra-xuv700-full-price-list-revealed-bookings-open-october-7-422168",
  "https://www.skoda-auto.co.in/news/news-detail/new-skoda-rapid",
  "https://www.hondacarindia.com/pressreleaseattachment/honda%20cars%20india%20launches%20refreshed%20new%20jazz.pdf#page=1",
  "https://www.india.ford.com/about-ford/media/newsroom/2016/jul-12/",
  "https://www.autocarindia.com/car-news/new-hyundai-i20-launched-at-rs-680-lakh-419086",
  "https://www.autocarindia.com/car-news-amp/2019-maruti-suzuki-baleno-facelift-price-variants-explained-411292",
  "https://www.prnewswire.com/in/news-releases/the-business-athlete-the-all-new-bmw-5-series-launched-in-india-631548833.html",
  "https://www.hondacarindia.com/pressreleaseattachment/honda%20cars%20india%20introduces%20new%20and%20enriched%20grade%20in%20honda%20wr-v.pdf#page=2"
]
def launch(index, brand, model, year, engine, trims, specs, automatic=False, fuel="Petrol"):
    for trim in trims.split("|"):
        variant = trim+" "+engine+(" AT" if automatic else " MT")
        key=re.sub("[^a-z0-9]+","-",f"in-{brand}-{model}-{year}-{variant}".lower())
        add(key,brand=brand,model=model,variant=variant,fuel=fuel,releaseYear=year,
            transmission="Automatic" if automatic else "Manual",features=specs,source=refs[index])

launch(0,"Volkswagen","Polo",2020,"1.0 MPI","Trendline|Comfortline|Highline Plus",["BS VI","Three-cylinder petrol","Multi-point injection"])
launch(0,"Volkswagen","Polo",2020,"1.0 TSI","Highline Plus",["Turbo petrol","6-speed manual"])
launch(0,"Volkswagen","Polo",2020,"1.0 TSI","GT",["Turbo petrol","6-speed automatic"],True)
launch(0,"Volkswagen","Vento",2020,"1.0 TSI","Trendline|Comfortline|Highline|Highline Plus",["BS VI","Turbo petrol","6-speed manual"])
launch(0,"Volkswagen","Vento",2020,"1.0 TSI","Highline|Highline Plus",["BS VI","Turbo petrol","6-speed automatic"],True)
for engine,fuel in [("2.0","Petrol"),("2.2","Diesel")]:
    launch(1,"Mahindra","XUV700",2021,engine,"MX",["5 seats","6-speed manual","Android Auto"],fuel=fuel)
    for auto in [False,True]:
        launch(1,"Mahindra","XUV700",2021,engine,"AX3|AX5",["5-seat configuration","Turbocharged engine"],auto,fuel)
        launch(1,"Mahindra","XUV700",2021,engine,"AX7",["7 seats","Turbocharged engine"],auto,fuel)
launch(2,"Skoda","Rapid",2020,"1.0 TSI","Rider|Ambition|Onyx|Style|Monte Carlo",["999 cc","Turbo petrol","6-speed manual"])
for auto in [False,True]:
    launch(3,"Honda","Jazz",2020,"1.2 i-VTEC","V|VX|ZX",["BS VI","CVT with paddle shifters" if auto else "5-speed manual"],auto)
launch(4,"Ford","Mustang",2016,"5.0 V8","GT",["19-inch wheels","HID headlights","6-speed automatic"],True)

def quote(s):
    return "'"+s.replace("'","''")+"'"
out = Path("cloudflare/migrations/0003_india_catalogue.sql")
with out.open("w",encoding="utf8",newline="\n") as file:
    file.write("-- Indian reference catalogue. tco-india by bhavabhuthi (CC BY 4.0), CarDekho and Ford India. See README.\n")
    for key, car in rows.items():
        data=json.dumps(car,separators=(",",":"))
        file.write(f"INSERT INTO cars(slug,data) VALUES({quote(key)},{quote(data)});\n")
    for slug,idx,specs in [
        ("maruti-suzuki-baleno-delta",6,["1.2L petrol","5-speed manual","Dual front airbags"]),
        ("maruti-suzuki-baleno-zeta",6,["1.2L petrol","5-speed manual","Dual front airbags"]),
        ("hyundai-i20-magna",5,["1.2L petrol","5-speed manual"]),
        ("hyundai-i20-sportz",5,["1.2L petrol","5-speed manual"]),
        ("bmw-5-series-520d",7,["2.0L diesel","8-speed automatic"]),
        ("bmw-5-series-530d",7,["3.0L diesel","8-speed automatic"]),
        ("honda-wr-v-vx-mt",8,["1.2L i-VTEC","5-speed manual"]),
    ]:
        patch=json.dumps(dict(features=specs,source=refs[idx],referenceYear=True))
        file.write(f"UPDATE cars SET data=json_patch(data,{quote(patch)}) WHERE slug={quote(slug)};\n")
print("Variants",len(rows),"Brands",len({c["brand"] for c in rows.values()}),
      "Models",len({(c["brand"],c["model"]) for c in rows.values()}),
      "With equipment",sum(bool(c["features"]) for c in rows.values()),
      "With years",sum(bool(c.get("releaseYear") or c.get("modelLaunch")) for c in rows.values()))
