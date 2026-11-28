from PIL import Image, ImageDraw, ImageFont

W, H = 720, 440
img = Image.new("RGB", (W, H), "#0b3d2e")
d = ImageDraw.Draw(img)

# card background + border
d.rounded_rectangle([12,12,W-12,H-12], radius=18, outline="#d4af37", width=4)

# header band
d.rectangle([12,12,W-12,86], fill="#0f5132")
d.text((34, 30), "FINTrage QA TEST DOCUMENT", fill="#ffffff", font=ImageFont.load_default(size=26))
d.text((34, 62), "NOT A REAL ID  ·  FOR SECURITY DEMO ONLY", fill="#ffd166", font=ImageFont.load_default(size=15))

# photo placeholder
d.rounded_rectangle([34, 110, 214, 330], radius=10, fill="#123f30", outline="#2f7a5d", width=2)
d.ellipse([94, 150, 154, 210], fill="#4b7a68")
d.rounded_rectangle([74, 220, 174, 310], radius=30, fill="#4b7a68")

# fields
font_l = ImageFont.load_default(size=14)
font_v = ImageFont.load_default(size=20)
fields = [
    ("FULL NAME", "QA AUDIT TEST ACCOUNT"),
    ("DOCUMENT NO.", "QA-0000-0000"),
    ("DATE OF BIRTH", "01/01/1990"),
    ("ISSUED", "27/11/2026"),
]
y = 112
for label, value in fields:
    d.text((250, y), label, fill="#8fd3b6", font=font_l)
    d.text((250, y + 18), value, fill="#ffffff", font=font_v)
    y += 58

# bottom strip
d.rectangle([34, 350, W-34, 352], fill="#2f7a5d")
d.text((34, 368), "This card was generated for an authorised penetration test.", fill="#8fd3b6", font=font_l)

# diagonal watermark
wm = Image.new("RGBA", (W, H), (0,0,0,0))
wd = ImageDraw.Draw(wm)
wd.text((150, 190), "SAMPLE", fill=(255,255,255,48), font=ImageFont.load_default(size=120))
img = Image.alpha_composite(img.convert("RGBA"), wm).convert("RGB")

img.save("/tmp/opencode/demo/sample-id.png", "PNG", optimize=True)
print("saved sample-id.png", img.size)
