import sys, pathlib
d = pathlib.Path(__file__).parent
out = d.parent / "app" / "static" / "index.html"
t = (d/"index.template.html").read_text()
t = t.replace("<!--SPRITE-->", (d/"sprite.part.html").read_text().rstrip("\n"))
t = t.replace("<!--STHLM-->", (d/"sthlm.part.html").read_text().rstrip("\n"))
out.write_text(t)
print("ok", len(t))
