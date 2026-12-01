# Контактный лист: PNG-страницы → сетка на одном листе.
#   python3 tools/contact.py out.png cols файл1.png файл2.png …
import sys, fitz
out, cols = sys.argv[1], int(sys.argv[2])
files = sys.argv[3:]
docs = [fitz.open(f) for f in files]
w, h = 595, 842
cells = []
page = fitz.open()
pg = page.new_page(width=w, height=h)
pad = 10
cw = (w - pad * (cols + 1)) / cols
ch = cw * 1.414
per = cols * 2
for i, d in enumerate(docs):
    col = i % cols
    row = (i // cols) % 2
    if i and i % per == 0:
        pg = page.new_page(width=w, height=h)
    r = fitz.Rect(pad + col * (cw + pad), pad + row * (ch + pad), pad + col * (cw + pad) + cw, pad + row * (ch + pad) + ch)
    pg.insert_image(r, filename=files[i])
page.save(out)
page.close()
d = fitz.open(out)
d[0].get_pixmap(dpi=100).save(out)
print(out, d.page_count)

