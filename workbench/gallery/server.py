#!/usr/bin/env python3
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path, PureWindowsPath
from urllib.parse import unquote
import os

GALLERY_DIR = Path(__file__).resolve().parent
PUBLIC_DIR = GALLERY_DIR.parent / "public"
PORT = int(os.environ.get("PORT", "4173"))


def safe_url_parts(path):
    parts = []
    for part in path.split("/"):
        if not part or part in (".", ".."):
            continue
        windows_part = PureWindowsPath(part)
        if windows_part.drive or windows_part.is_absolute() or "\\" in part:
            return None
        parts.append(part)
    return parts


class GalleryHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = unquote(path.split("?", 1)[0].split("#", 1)[0])
        parts = safe_url_parts(path)
        if parts is None:
            return str(GALLERY_DIR / "__not_found__")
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
