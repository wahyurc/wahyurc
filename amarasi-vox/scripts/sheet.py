import sys, glob
from PIL import Image, ImageDraw
files = sorted(glob.glob('out/stills/t*.png'), key=lambda f: float(f.split('/t')[1][:-4]))
ims = [Image.open(f) for f in files]
w, h = ims[0].size
cols = 6
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * h), 'white')
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * w, (i // cols) * h
    sheet.paste(im, (x, y))
    s = 0.4
    # safe zone
    d.rectangle([x + 120 * s, y + 288 * s, x + 888 * s, y + 1248 * s], outline='cyan')
    d.text((x + 6, y + 6), f.split('/t')[1][:-4], fill='red')
sheet.save(sys.argv[1])
