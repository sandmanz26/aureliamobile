from PIL import Image, ImageChops
import glob,os
D='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/shots/'
for b in sorted(glob.glob(D+'base-*.png')):
    a=b.replace('/base-','/slim-'); A=Image.open(b).convert('RGB'); B=Image.open(a).convert('RGB')
    if A.size!=B.size: print(os.path.basename(b),'SIZE',A.size,B.size); continue
    A=A.crop((0,28,*A.size)); B=B.crop((0,28,*B.size))
    d=ImageChops.difference(A,B); bb=d.getbbox()
    n=sum(1 for p in d.getdata() if max(p)>16)
    print(os.path.basename(b)[5:], 'diffpx',n,'bbox',bb)
