import json,os,sys,urllib.request as u,concurrent.futures as cf
R='www/ph';UA={'User-Agent':'texture-fetch/1.0'}
def get(url,p):
    if os.path.exists(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    d=u.urlopen(u.Request(url,headers=UA),timeout=60).read();open(p+'.t','wb').write(d);os.replace(p+'.t',p)
def J(i):return json.load(u.urlopen(u.Request('https://api.polyhaven.com/files/'+i,headers=UA),timeout=60))
def tex(i,res='2k'):
    f=J(i);n=0
    for k,o in(('Diffuse','d'),('nor_gl','n'),('arm','r')):
        if k in f:get(f[k][res]['jpg']['url'],f'{R}/{i}/{o}.jpg');n+=1
    return i,n
def mod(i,res='1k'):
    f=J(i)['gltf'][res]['gltf'];get(f['url'],f'{R}/{i}/m.gltf')
    for k,v in f['include'].items():
        q=os.path.normpath(k)
        if q.startswith(('..','/')):raise ValueError(k)
        get(v['url'],f'{R}/{i}/{q}')
    return i,len(f['include'])
def hdr(i):
    get(J(i)['hdri']['1k']['hdr']['url'],f'{R}/{i}.hdr');return i,1
T='concrete_wall_008 precast_concrete_wall terrazzo_tiles smooth_concrete_floor metal_plate metal_plate_02 leather_white fabric_leather_02 red_sand terrain_red_01 cracked_red_ground herringbone_parquet beige_wall_001 blue_metal_plate rubber_tiles knitted_fleece rock_face_03 wood_table_001'.split()
M='namaqualand_boulder_02 namaqualand_boulder_03 namaqualand_boulder_05 moon_rock_01 moon_rock_03 moon_rock_05 round_wooden_table_01 dining_chair_02 electric_stove vintage_electric_kettle modern_ceiling_lamp_01 potted_plant_04 potted_plant_01 painted_wooden_cabinet industrial_microscope chemistry_set metal_office_desk korean_fire_extinguisher_01 hanging_industrial_lamp mounted_fluorescent_lights modular_airduct_circular_01 steel_frame_shelves_01 utility_box_01 power_box_01 vintage_spacecraft_instrument vintage_radio_transceiver small_lpg_tank security_camera_01 classic_laptop tool_cart food_apple_01 tea_set_01'.split()
H='studio_small_09 machine_shop_02 vintage_measuring_lab kiara_interior industrial_sunset_02_puresky goegap'.split()
with cf.ThreadPoolExecutor(10) as x:
    fs={x.submit(f,i):i for f,L in((tex,T),(mod,M),(hdr,H)) for i in L}
    for q in cf.as_completed(fs):
        try:q.result()
        except Exception as e:print('FAIL',fs[q],repr(e)[:120])
