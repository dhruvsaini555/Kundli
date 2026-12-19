import json, os, re, shutil, unicodedata
from collections import defaultdict

RAW = "tools/raw"
OUT = "data/cities"
MIN_POP = 0   # 0 = include all villages/towns; use 5000 for a smaller, towns-only set
SKIP = {"PPLX", "PPLH", "PPLQ", "PPLW", "PPLCH"}  # city sections, historical, abandoned

# Old/common names people still use -> current GeoNames name
ALIASES = {
    "mumbai": ["bombay"], "chennai": ["madras"], "kolkata": ["calcutta"],
    "gurugram": ["gurgaon"], "bengaluru": ["bangalore"], "pune": ["poona"],
    "vadodara": ["baroda"], "kochi": ["cochin"], "thiruvananthapuram": ["trivandrum"],
    "varanasi": ["benares", "banaras"], "prayagraj": ["allahabad"], "mysuru": ["mysore"],
    "kanpur": ["cawnpore"], "shimla": ["simla"], "puducherry": ["pondicherry"],
    "mangaluru": ["mangalore"], "visakhapatnam": ["vizag"], "tiruchirappalli": ["trichy"],
}

def norm(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9 ]", "", s).strip()

def key_of(n):
    return (n + "__")[:2].replace(" ", "_")

def load_codes(path):
    d = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            p = line.rstrip("\n").split("\t")
            d[p[0]] = p[2]  # code -> ascii name
    return d

admin1 = load_codes(f"{RAW}/admin1CodesASCII.txt")
admin2 = load_codes(f"{RAW}/admin2Codes.txt")

shards = defaultdict(list)
count = 0
with open(f"{RAW}/IN.txt", encoding="utf-8") as f:
    for line in f:
        p = line.rstrip("\n").split("\t")
        if p[6] != "P" or p[7] in SKIP:
            continue
        pop = int(p[14] or 0)
        if pop < MIN_POP:
            continue
        name = p[2] or p[1]
        n = norm(name)
        if not n:
            continue
        state = admin1.get("IN." + p[10], "")
        district = admin2.get(f"IN.{p[10]}.{p[11]}", "")
        lat, lon = round(float(p[4]), 4), round(float(p[5]), 4)
        shards[key_of(n)].append((pop, [name, district, state, lat, lon]))
        count += 1
        if pop >= 100000 and n in ALIASES:
            for a in ALIASES[n]:
                shards[key_of(norm(a))].append((pop, [f"{a.title()} ({name})", district, state, lat, lon]))

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
for k, rows in shards.items():
    rows.sort(key=lambda x: -x[0])  # biggest places first
    with open(f"{OUT}/{k}.json", "w", encoding="utf-8") as f:
        json.dump([r for _, r in rows], f, separators=(",", ":"), ensure_ascii=False)

print(f"{count} places written into {len(shards)} files in {OUT}/")