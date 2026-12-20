# NEXUS CORE Homelab · Mantenedor editorial: Douglas Lima de Azevedo (@azeved-tm)
from datetime import datetime, timedelta, timezone
from html import escape as e
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from contextlib import closing
import json
from pathlib import Path
import sqlite3
from urllib.parse import parse_qs

from connectors import discovery, proxmox
from connectors.snapshot import STATES, ICONS

ROOT = Path(__file__).resolve().parent
QUEUE = discovery.Queue()
URL = "http://localhost:8765"


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


def initialize(db):
    discovery.initialize(db)
    db.execute("""CREATE TABLE IF NOT EXISTS items(
        name TEXT PRIMARY KEY, kind TEXT, team TEXT, parent TEXT,
        state TEXT, source TEXT, stamp TEXT, icon TEXT)""")
    if not any(row[1] == "icon" for row in db.execute("PRAGMA table_info(items)")):
        db.execute("ALTER TABLE items ADD COLUMN icon TEXT")


def change(db, data):
    name = data["name"].strip()
    team = data.get("team", "").strip()
    if not name or max(len(name), len(team)) > 80:
        raise ValueError
    action = data.get("action")
    icon = data.get("icon", "box")
    if icon not in ICONS:
        raise ValueError
    if action == "rename":
        if not team:
            raise ValueError
        db.execute("UPDATE items SET team=? WHERE team=?", (team, name))
        return
    if action == "edit":
        if not team:
            raise ValueError
        item = db.execute("SELECT kind,source FROM items WHERE name=?", (name,)).fetchone()
        if not item:
            raise ValueError
        kind, source = item
        if source == "Manual":
            parent = data.get("parent", "")
            validate_parent(db, kind, parent)
            db.execute("UPDATE items SET parent=?, icon=? WHERE name=?",
                       (parent, icon if kind == "Serviço" else None, name))
            if data.get("state"):
                change(db, dict(data, action="state"))
        action = "group"
    if action == "group":
        if not team:
            raise ValueError
        db.execute("UPDATE items SET team=? WHERE name=?", (team, name))
        return
    state = data["state"]
    if state not in STATES:
        raise ValueError
    if action == "state":
        db.execute("UPDATE items SET state=?,source='Manual',stamp=? WHERE name=? AND source='Manual'",
                   (state, now(), name))
        return
    kind = data["kind"]
    parent = data.get("parent", "")
    if kind not in ("Serviço", "Host") or not team:
        raise ValueError
    if name.casefold().startswith("pve / "):
        raise ValueError
    validate_parent(db, kind, parent)
    db.execute("INSERT INTO items VALUES(?,?,?,?,?,?,?,?)",
               (name, kind, team, parent, state, "Manual", now(), icon if kind == "Serviço" else None))


def validate_parent(db, kind, parent):
    if parent and (kind != "Serviço" or not db.execute(
            "SELECT 1 FROM items WHERE kind='Host' AND name=?", (parent,)).fetchone()):
        raise ValueError


UI = ROOT / "ui"
ASSETS = {"/integrations.css": "text/css", "/integrations.js": "text/javascript",
          "/style.css": "text/css", "/app.js": "text/javascript",
          "/hardware.js": "text/javascript", "/mark.svg": "image/svg+xml",
          "/manrope.woff2": "font/woff2", "/plex.woff2": "font/woff2"}


def model(db, demo=False):
    if demo:
        moment = datetime.now(timezone.utc)
        rows = [dict(name=name, kind=kind, team=team, parent=parent,
                     state=state, source="Demonstração", icon=icon,
                     stamp=(moment - timedelta(seconds=age)).strftime("%Y-%m-%d %H:%M:%S UTC"))
                for name, kind, team, parent, state, icon, age in
                json.loads((ROOT / "fixtures/demo.json").read_text())]
    else:
        keys = ("name", "kind", "team", "parent", "state", "source", "stamp", "icon")
        rows = [dict(zip((*keys, "origin"), row)) for row in db.execute(
            """SELECT i.*, o.label FROM items i LEFT JOIN bindings b ON i.name=b.name
               LEFT JOIN origins o ON o.scope=b.scope ORDER BY i.name""")]
    result = dict(rows=rows, demo=demo, states=STATES,
                  proxmox=not demo and (ROOT / "local.json").is_file(),
                  session=not demo and QUEUE.session is not None)
    if demo:
        sample = json.loads((ROOT / "fixtures/proxmox.json").read_text())
        origin, items = discovery.snapshot.normalize(sample_file(), now())
        result["samples"] = {"proxmox": discovery.nodes(proxmox.normalize(sample), now()), "json": items}
        result["sampleOrigin"] = origin
    return result


def sample_file():
    return json.loads((ROOT / "fixtures/inventory.json").read_text())


def page(db, demo=False, message=""):
    data = json.dumps(dict(model(db, demo), message=message), ensure_ascii=False)
    return (UI / "index.html").read_text().replace("__MODEL__", e(data))


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send(self, payload, mime, status=200):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(payload)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy",
                         "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; "
                         "font-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; "
                         "form-action 'self'; base-uri 'none'")
        self.end_headers()
        self.wfile.write(payload)

    def do_GET(self):
        if self.headers.get("Host") != URL[7:]:
            return self.send_error(404)
        if self.path == "/inventory.json":
            return self.send(json.dumps(sample_file()).encode(), "application/json")
        if self.path in ASSETS:
            return self.send((UI / self.path[1:]).read_bytes(), ASSETS[self.path])
        if self.path == "/demo":
            return self.send(page(None, True).encode(), "text/html; charset=utf-8")
        if self.path != "/":
            return self.send_error(404)
        with closing(sqlite3.connect(ROOT / "local.db")) as db:
            self.send(page(db).encode(), "text/html; charset=utf-8")

    def do_POST(self):
        if self.headers.get("Origin") != URL or self.headers.get("Host") != URL[7:] or self.path not in ("/", "/integrations"):
            return self.send_error(403)
        with closing(sqlite3.connect(ROOT / "local.db")) as db:
            if self.path == "/integrations":
                return self.integration(db)
            self.update(db)

    def integration(self, db):
        try:
            size = int(self.headers["Content-Length"] or 0)
            if self.headers.get_content_type() != "application/json" or not 0 < size <= 262144:
                raise discovery.ReviewError("Envie JSON de até 256 KiB.")
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError
            result = QUEUE.handle(db, ROOT, data)
            result["session"] = QUEUE.session is not None
            if data.get("action") == "apply":
                result.update(model(db))
        except discovery.ReviewError as exc:
            return self.send(json.dumps(dict(message=str(exc))).encode(), "application/json", 400)
        except (ValueError, KeyError, TypeError, RecursionError, sqlite3.Error):
            return self.send(b'{"message":"Revise os dados e repita a consulta."}', "application/json", 400)
        self.send(json.dumps(result).encode(), "application/json")

    def update(self, db):
        error = ""
        try:
            size = int(self.headers["Content-Length"] or 0)
            if not 0 < size <= 8192:
                raise ValueError
            data = {k: v[0] for k, v in parse_qs(self.rfile.read(size).decode()).items()}
            with db:
                if data.get("action", "add") not in ("add", "edit", "group", "state", "rename"):
                    raise ValueError
                change(db, data)
        except (ValueError, KeyError, sqlite3.IntegrityError):
            error = "Confira os campos, o nome único e a dependência. O prefixo PVE / é reservado."
        if self.headers.get("Accept") == "application/json":
            result = dict(model(db), message=error)
            return self.send(json.dumps(result).encode(), "application/json", 400 if error else 200)
        if error:
            return self.send(page(db, message=error).encode(), "text/html; charset=utf-8", 400)
        self.send_response(303)
        self.send_header("Location", "/")
        self.end_headers()


if __name__ == "__main__":
    with closing(sqlite3.connect(ROOT / "local.db")) as connection:
        initialize(connection)
    with ThreadingHTTPServer(("localhost", 8765), Handler) as server:
        print(URL, flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
