import json, math
from pathlib import Path
w=json.loads((Path(__file__).resolve().parents[1]/"world.json").read_text())
assert w["schema"]==1 and len(w["objects"])>100
assert {v["id"] for v in w["views"]}=={"overlook","forum","market","ascent","observatory","archive"}
for o in w["objects"]:
    assert o["kind"] in ("box","cylinder","sphere","torus")
    assert len(o["pos"])==len(o["size"])==3
    assert all(math.isfinite(x) for x in o["pos"]+o["size"])
    assert all(x>0 for x in o["size"][:2])
    assert o["size"][2]>=0 if o["kind"]=="torus" else o["size"][2]>0
    assert len(o["color"])==7 and o["color"][0]=="#"
    int(o["color"][1:],16)
stairs=[o for o in w["objects"] if o["name"].startswith("Ascent stair ")]
assert len(stairs)==12 and abs(stairs[-1]["size"][2]-3.6)<.01
assert all(abs(b["pos"][1]-a["pos"][1]-.42)<.01 for a,b in zip(stairs,stairs[1:]))
for v in w["views"]:
    assert math.dist(v["eye"],v["target"])>1
    x,y,z=v["walk"]
    assert z>=1.5 and abs(x)<50 and -51<y<55
    assert not any(o.get("solid") and abs(x-o["pos"][0])<o["size"][0]/2 and abs(y-o["pos"][1])<o["size"][1]/2 and z<o["pos"][2]+o["size"][2]/2 for o in w["objects"])
print(f"Validated {len(w['objects'])} objects and {len(w['views'])} views")
