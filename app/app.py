"""Static file server for the Stockholm Databricks User Group: Genie Ontology session site.

Uses only the Python standard library, so the app needs no dependencies.
"""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

STATIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
PORT = int(os.environ.get("DATABRICKS_APP_PORT", "8000"))


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def send_head(self):
        # Serve index.html for unknown paths (single-page app).
        path = self.translate_path(self.path)
        if not os.path.exists(path):
            self.path = "/index.html"
        return super().send_head()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), partial(Handler, directory=STATIC_DIR))
    print(f"Serving {STATIC_DIR} on port {PORT}")
    server.serve_forever()
