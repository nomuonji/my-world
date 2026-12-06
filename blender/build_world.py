import bpy, json, os
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
concept=os.environ.get("MY_WORLD_CONCEPT","baseline")
assert concept in ("baseline","nature","festival","memory","evening")
out=root/"dist" if concept=="baseline" else root/"dist"/concept;out.mkdir(parents=True,exist_ok=True)
data=json.loads((root/("world.json" if concept=="baseline" else "dist/concepts/"+concept+".json")).read_text(encoding="utf-8"))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
materials={}
def mat(o):
    key=(o["color"],o.get("emission",0),o.get("finish",""))
    if key not in materials:
        rgb=tuple(int(key[0][i:i+2],16)/255 for i in (1,3,5))
        rgb=tuple(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4 for c in rgb)
        m=bpy.data.materials.new(str(key));m.diffuse_color=(*rgb,1);m.use_nodes=True
        p=m.node_tree.nodes.get("Principled BSDF")
        p.inputs["Base Color"].default_value=(*rgb,1)
        p.inputs["Roughness"].default_value={"glass":.12,"liquid":.19,"ceramic":.42,"paper":.95}.get(key[2],.72)
        if key[2]=="glass":
            p.inputs["Alpha"].default_value=.22
            m.diffuse_color=(*rgb,.22)
            if hasattr(m,"surface_render_method"):m.surface_render_method="DITHERED"
            elif hasattr(m,"blend_method"):m.blend_method="BLEND"
        if key[1]:
            emission=p.inputs.get("Emission Color") or p.inputs.get("Emission")
            if emission is not None: emission.default_value=(*rgb,1)
            strength=p.inputs.get("Emission Strength")
            if strength is not None: strength.default_value=key[1]
        materials[key]=m
    return materials[key]
for o in data["objects"]:
    a,b,c=o["size"];pos=o["pos"];kind=o["kind"]
    if kind=="graphic":
        bpy.ops.mesh.primitive_plane_add(size=1,location=pos)
        obj=bpy.context.object;obj.name=o["catalog"]+" "+o["name"];obj.scale=(a,b,1);obj.rotation_euler=tuple(o["rot"])
        key=("graphic",o["graphic"])
        if key not in materials:
            m=bpy.data.materials.new(o["graphic"]);m.use_nodes=True;nodes=m.node_tree.nodes
            tex=nodes.new("ShaderNodeTexImage");tex.image=bpy.data.images.load(str(root/"dist"/"graphics"/(o["graphic"]+".png")));tex.image.pack()
            m.node_tree.links.new(tex.outputs["Color"],nodes.get("Principled BSDF").inputs["Base Color"]);materials[key]=m
        obj.data.materials.append(materials[key]);continue
    if kind=="mesh":
        mesh=bpy.data.meshes.new(o["name"])
        mesh.from_pydata(o["vertices"],[],o["faces"]);mesh.update()
        obj=bpy.data.objects.new(o["name"],mesh);scene.collection.objects.link(obj);obj.location=pos
        attr=mesh.color_attributes.new(name="TerrainColor",type="FLOAT_COLOR",domain="POINT")
        for i,c in enumerate(o["colors"]):
            attr.data[i].color=tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1.0,)
        m=bpy.data.materials.new("Terrain vertex colors");m.use_nodes=True
        nodes=m.node_tree.nodes;node=nodes.new("ShaderNodeVertexColor");node.layer_name="TerrainColor"
        m.node_tree.links.new(node.outputs["Color"],nodes.get("Principled BSDF").inputs["Base Color"])
        nodes.get("Principled BSDF").inputs["Roughness"].default_value=.42 if o.get("finish")=="ceramic" else .92
        obj.data.materials.append(m)
        for p in mesh.polygons:p.use_smooth=True
        continue
    if kind=="box": bpy.ops.mesh.primitive_cube_add(size=1,location=pos)
    elif kind=="cylinder": bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=1,depth=1,location=pos)
    elif kind=="sphere": bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12,radius=1,location=pos)
    elif kind=="cone": bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=1,radius2=0,depth=1,location=pos)
    elif kind=="rock": bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1,location=pos)
    elif kind=="torus": bpy.ops.mesh.primitive_torus_add(major_segments=96,minor_segments=8,major_radius=a,minor_radius=b,location=pos)
    else: raise ValueError(kind)
    obj=bpy.context.object;obj.name=(o.get("catalog","")+" "+o["name"]).strip()
    if kind!="torus": obj.scale=(a,b,c)
    obj.rotation_euler=tuple(o.get("rot",[0,0,0]))
    obj.data.materials.append(mat(o))
    if kind in ("sphere","torus"):
        for p in obj.data.polygons:p.use_smooth=True
world=bpy.data.worlds.new("Blue hour");scene.world=world;world.use_nodes=True
world.node_tree.nodes["Background"].inputs[0].default_value=(.13,.17,.20,1)
if concept!="baseline":
    sky=data["atmosphere"]["sky"][0]
    rgb=tuple(((sky>>shift)&255)/255 for shift in (16,8,0))
    world.node_tree.nodes["Background"].inputs[0].default_value=tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in rgb)+(1.0,)
world.node_tree.nodes["Background"].inputs[1].default_value=.65
def area(name,loc,target,energy,color,size):
    bpy.ops.object.light_add(type="AREA",location=loc)
    l=bpy.context.object;l.name=name;l.data.energy=energy;l.data.color=color;l.data.shape="DISK";l.data.size=size
    l.rotation_euler=(Vector(target)-l.location).to_track_quat("-Z","Y").to_euler()
area("Warm sky",(-40,-35,65),(0,10,0),85000,(1,.7,.43),55)
area("Cool sky",(40,35,50),(0,10,0),60000,(.47,.66,1),60)
for i,l in enumerate(data.get("lights",[])):
    area("Working light "+str(i),l["pos"],l["target"],l["power"],(1,.78,.55),.45 if l["power"]>50 else .14)
for v in data["views"]:
    bpy.ops.object.camera_add(location=v["eye"])
    cam=bpy.context.object;cam.name=v["id"];cam.data.lens=32
    cam.rotation_euler=(Vector(v["target"])-cam.location).to_track_quat("-Z","Y").to_euler()
    if v["id"]=="overlook":scene.camera=cam
# CPU Cycles works on hosted headless runners without a GPU or display.
scene.render.engine="CYCLES";scene.cycles.device="CPU";scene.cycles.samples=32 if concept=="evening" else 24 if concept=="baseline" else 12;scene.cycles.use_denoising=True
scene.render.resolution_x=1280 if concept=="baseline" else 960;scene.render.resolution_y=800 if concept=="baseline" else 600;scene.render.resolution_percentage=100
scene.render.image_settings.file_format="PNG";scene.render.filepath=str(out/"district-01.png")
bpy.ops.wm.save_as_mainfile(filepath=str(out/"district-01.blend"))
bpy.ops.export_scene.gltf(filepath=str(out/"district-01.glb"),export_format="GLB",export_cameras=False,export_lights=False)
def render():
    try:
        bpy.ops.render.render(write_still=True)
    except RuntimeError as exc:
        if "OpenImageDenoiser" not in str(exc):raise
        print("OIDN unavailable: retry with denoising disabled")
        scene.cycles.use_denoising=False
        scene.cycles.samples=max(24,scene.cycles.samples)
        bpy.ops.render.render(write_still=True)
render()
for name in (("study","forum","market","repair","game","label","food","stage","quay","archive") if concept=="evening" else ("study","forum")):
    scene.camera=bpy.data.objects[name]
    scene.render.filepath=str(out/(name+".png"))
    render()
