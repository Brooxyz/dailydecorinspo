"""Join the printable PNG pages (scripts/make-printable.mjs) into public/printables/room-planner.pdf (US Letter)."""
from pathlib import Path

from PIL import Image

DIR = Path(__file__).resolve().parent.parent / "public" / "printables"
pages = [Image.open(DIR / f"room-planner-p{i}.png").convert("RGB") for i in (1, 2)]
out = DIR / "room-planner.pdf"
pages[0].save(out, save_all=True, append_images=pages[1:], resolution=150.0)
for i in (1, 2):
    (DIR / f"room-planner-p{i}.png").unlink()
print("wrote", out)
