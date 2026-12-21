import sys
from PIL import Image, ImageChops
S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots'
for ui in (13,14):
  for k in ('create','discover','progress','me'):
    a=Image.open(f'{S}/pg2-staging-v{ui}-{k}.png').convert('RGB'); b=Image.open(f'{S}/pg2-phone-v{ui}-{k}.png').convert('RGB')
    if a.size!=b.size: print(ui,k,'size',a.size,b.size); continue
    d=ImageChops.difference(a,b).convert('L').point(lambda v:255 if v>8 else 0)
    n=sum(1 for v in d.getdata() if v); box=d.getbbox()
    print(ui,k,'diff px',n,'bbox',box)
    d.save(f'{S}/pg2-diffmask-v{ui}-{k}.png')
