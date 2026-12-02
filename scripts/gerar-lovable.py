"""Gera entrega-lovable/grownt-lei-do-bem.html: a LP inteira em UM arquivo (CSS, JS e imagens embutidos)."""
import base64, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text(encoding="utf-8")
css = (root / "assets/styles.css").read_text(encoding="utf-8")
mime = {".webp": "image/webp", ".png": "image/png"}

def data_uri(name):
    f = root / "assets" / name
    return f"data:{mime[f.suffix]};base64," + base64.b64encode(f.read_bytes()).decode()

css = re.sub(r'url\("([\w.-]+\.(?:webp|png))"\)', lambda m: f'url("{data_uri(m.group(1))}")', css)
html = html.replace('<link rel="stylesheet" href="assets/styles.css">', "<style>\n" + css + "\n</style>")
html = re.sub(r'\s*<link rel="preload" as="image" href="assets/hero-bg.webp">', "", html)
for js in ("form-config.js", "main.js"):
    code = (root / "assets" / js).read_text(encoding="utf-8")
    html = re.sub(rf'<script src="assets/{js}"( defer)?></script>', lambda m: "<script>\n" + code + "\n</script>", html)
# a imagem de compartilhamento (og:image) precisa de URL pública; removida no arquivo único
html = re.sub(r'\s*<meta property="og:image"[^>]*>', "", html)
html = re.sub(r'(src|href)="assets/([\w.-]+\.(?:webp|png))"', lambda m: f'{m.group(1)}="{data_uri(m.group(2))}"', html)
# main.js precisa rodar depois do HTML: o bloco já está no fim do <body>
assert "assets/" not in html.replace("assets/logos/", ""), "sobrou referência a assets/"
out = root / "entrega-lovable" / "grownt-lei-do-bem.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print(out, round(out.stat().st_size / 1024), "KB")
