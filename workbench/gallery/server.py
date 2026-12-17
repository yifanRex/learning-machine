#!/usr/bin/env python3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

GALLERY_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = GALLERY_DIR.parent / "public"
PORT = int(os.environ.get("PORT", "4173"))


class GalleryHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = path.split("?", 1)[0].split("#", 1)[0]
        parts = [part for part in path.split("/") if part and part not in (".", "..")]
        if parts and parts[0] == "public":
            return str(PUBLIC_DIR.joinpath(*parts[1:]))
        if parts and parts[0] == "gallery":
            parts = parts[1:]
        if not parts:
            parts = ["index.html"]
        return str(GALLERY_DIR.joinpath(*parts))

    def end_headers(self):
        if self.path.endswith(".html") or self.path == "/":
            self.send_header("Cache-Control", "no-store")
        else:
            self.send_header("Cache-Control", "public, max-age=300")
        super().end_headers()


if __name__ == "__main__":
    server = ThreadingHTTPServer(("0.0.0.0", PORT), GalleryHandler)
    print(f"Prism gallery listening on {PORT}", flush=True)
    server.serve_forever()
