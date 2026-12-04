import os, sys, json, re
from PIL import Image
# uso: python3 scripts/gtadb_blocks.py <cartella gtadb.org>/maps/tiles/6/day tiles/game
SRC=sys.argv[1]; OUT=sys.argv[2]
os.makedirs(OUT,exist_ok=True)
SEA=Image.open(f'{SRC}/0/0,0,0.jpg').convert('RGB').getpixel((5,5))
print('sea',SEA)
keys=[]
for z in range(6):
  d=f'{SRC}/{z}'; tiles={}
  for f in os.listdir(d):
    m=re.match(r'(\d+),(\d+),(\d+)\.jpg',f)
    if m: tiles[(int(m[2]),int(m[3]))]=f'{d}/{f}'
  N=8  # tiles per block side
  blocks={}
  for (y,x) in tiles: blocks.setdefault((y//N,x//N),[]).append((y,x))
  for (by,bx),lst in sorted(blocks.items()):
    ys=[y for y,_ in lst]; xs=[x for _,x in lst]
    # crop block to the existing tile extent when block is partial (z0-z2)
    w=N; h=N
    im=Image.new('RGB',(N*256,N*256),SEA)
    for (y,x) in lst: im.paste(Image.open(tiles[(y,x)]).convert('RGB'),((x-bx*N)*256,(y-by*N)*256))
    if z<3:
      im=im.crop((0,0,(max(xs)-bx*N+1)*256,(max(ys)-by*N+1)*256))
    k=f'{z}/{by},{bx}'; os.makedirs(f'{OUT}/{z}',exist_ok=True)
    im.save(f'{OUT}/{k}.webp','WEBP',quality=80,method=5)
    keys.append(k)
  print(z,len(blocks))
json.dump({'sea':'#%02x%02x%02x'%SEA,'n':8,'keys':keys},open(f'{OUT}/index.json','w'))
print(len(keys))
