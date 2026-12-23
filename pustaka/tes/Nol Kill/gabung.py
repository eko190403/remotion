import sys;from PIL import Image
a=[Image.open(f) for f in sys.argv[2:]];W=max(i.width for i in a);o=Image.new("RGB",(W,sum(i.height for i in a)));y=0
for i in a:o.paste(i,(0,y));y+=i.height
o.save(sys.argv[1],quality=86)
