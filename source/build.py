"""Rebuild ../index.html from src.html plus the three item lists.

    python3 source/build.py
"""
from pathlib import Path
here = Path(__file__).parent
src = (here / "src.html").read_text()
parts = [(here / n).read_text() for n in ("items.js.txt", "collage.js.txt", "cart.js.txt")]
(here.parent / "index.html").write_text(src.replace("/*ITEMS*/", "\n".join(parts)))
print("wrote index.html")
