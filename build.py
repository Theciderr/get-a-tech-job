"""Create a static deployment plus an optional offline, single-file edition. No dependencies."""
from pathlib import Path
root = Path(__file__).resolve().parent
out = root / "dist"
out.mkdir(exist_ok=True)
html = (root / "index.html").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + (root / "styles.css").read_text(encoding="utf-8") + '\n</style>')
scripts = []
for name in ("data.js", "app.js"):
    html = html.replace(f'<script defer src="{name}"></script>', '')
    scripts.append((root / name).read_text(encoding="utf-8").replace('</script', '<\\/script'))
html = html.replace("</body>", "<script>\n"+"\n".join(scripts)+"\n</script>\n</body>")
(out / "index.html").write_text(html, encoding="utf-8")
print("Built", out / "index.html")
