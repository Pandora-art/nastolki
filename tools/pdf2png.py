# Страницы PDF → PNG для проверки глазами.
#   python3 tools/pdf2png.py файл.pdf папка/префикс [dpi]
import sys, os
import fitz

src, prefix = sys.argv[1], sys.argv[2]
dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 110
os.makedirs(os.path.dirname(prefix) or '.', exist_ok=True)
doc = fitz.open(src)
out = []
for i, page in enumerate(doc):
    pix = page.get_pixmap(dpi=dpi)
    path = f"{prefix}-{i + 1}.png"
    pix.save(path)
    out.append(path)
print(f"{doc.page_count} стр. → {len(out)} PNG")
