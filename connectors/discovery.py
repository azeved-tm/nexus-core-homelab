"""Local review queue. Only the server's normalized evidence can be committed."""
from datetime import datetime, timezone
import hashlib
import json
import re
import secrets
import ssl
import threading
import time

from . import proxmox, snapshot


class ReviewError(ValueError):
    """Fixed messages safe to display, with no raw exception or credential data."""


def now():
    return datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC")


def initialize(db):
    db.execute("""CREATE TABLE IF NOT EXISTS bindings(
        name TEXT PRIMARY KEY, scope TEXT NOT NULL, external TEXT NOT NULL,
        UNIQUE(scope,external))""")
    db.execute("""CREATE TABLE IF NOT EXISTS origins(
        scope TEXT PRIMARY KEY, label TEXT NOT NULL)""")


def make_scope(provider, origin):
    return hashlib.sha256((provider + ":" + origin).encode()).hexdigest()


def nodes(rows, stamp):
    items = []
    for node, state in rows:
        key = snapshot.text(node, 74)
        if state not in snapshot.STATES:
            raise ValueError
        items.append(dict(key=key, name="PVE / " + key, team="Proxmox", kind="Host",
                          state=state, stamp=stamp, icon="server", parentKey=""))
    return items


def validate(items):
    if len(items) > snapshot.MAX_ITEMS:
        raise ReviewError("A consulta ultrapassou o limite de 250 itens.")
    hosts = {r["key"] for r in items if r["kind"] == "Host"}
    if (len({r["key"] for r in items}) != len(items)
            or len({r["name"].casefold() for r in items}) != len(items)):
        raise ReviewError("A fonte contém identificadores ou nomes repetidos. Revise os dados.")
    for row in items:
        if row["parentKey"] and row["parentKey"] not in hosts:
            raise ReviewError("Inclua o host de cada serviço no mesmo arquivo.")


def prepare(db, provider, scope, items, *, legacy=False):
    validate(items)
    records = db.execute("""SELECT i.name, i.kind, i.source, i.stamp, b.scope, b.external
                            FROM items i LEFT JOIN bindings b ON i.name=b.name""").fetchall()
    taken = {r[0].casefold() for r in records}
    linked = {r[5]: r for r in records if r[4] == scope}
    if legacy and provider == "proxmox":
        for r in records:
            if r[2] == "Proxmox" and not r[4] and r[0].startswith("PVE / "):
                linked.setdefault(r[0][6:], r)
    result = []
    for row in items:
        match = linked.pop(row["key"], None)
        status = "new"
        name = row["name"]
        if match:
            name = match[0]
            status = "update"
            if match[1] != row["kind"]:
                status = "conflict"
            elif row["stamp"] < match[3]:
                status = "older"
        elif name.casefold() in taken or (provider == "proxmox" and row["key"].casefold() in taken):
            status = "conflict"
        result.append(dict(row, name=name, status=status))
    if provider == "proxmox":
        for key, match in linked.items():
            missing = nodes([(key, snapshot.STATES[0])], now())[0]
            result.append(dict(missing, status="missing", name=match[0]))
    parents = {row["key"]: row for row in result}
    for row in result:
        parent = parents.get(row["parentKey"])
        row["parent"] = parent["name"] if parent else ""
        if parent and parent["status"] == "conflict":
            row["status"] = "conflict"
    return result


def commit(db, provider, scope, rows, selected):
    if (not isinstance(selected, list) or not selected or len(selected) > len(rows)
            or any(type(i) is not int or not 0 <= i < len(rows) for i in selected)
            or len(set(selected)) != len(selected)):
        raise ReviewError("Seleção inválida. Revise os itens.")
    subset = [rows[i] for i in selected]
    new = {r["key"] for r in rows if r["status"] == "new"}
    keys = {r["key"] for r in subset}
    source = "Proxmox" if provider == "proxmox" else "JSON"
    for r in subset:
        if r["status"] not in ("new", "update", "missing"):
            raise ReviewError("Conflitos e evidências antigas não podem ser importados.")
        if r["parentKey"] in new - keys:
            raise ReviewError("Selecione também o host do serviço.")
        if r["status"] == "new":
            db.execute("INSERT INTO items VALUES(?,?,?,?,?,?,?,?)",
                       (r["name"], r["kind"], r["team"], r["parent"],
                        r["state"], source, r["stamp"], r["icon"]))
        else:
            db.execute("UPDATE items SET state=?, stamp=?, parent=? WHERE name=? AND source=?",
                       (r["state"], r["stamp"], r["parent"], r["name"], source))
        db.execute("INSERT OR IGNORE INTO bindings VALUES(?,?,?)", (r["name"], scope, r["key"]))


def config_from_form(data):
    host = snapshot.text(data["host"], 253).lower()
    if not all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", label)
               for label in host.split(".")):
        raise ReviewError("Informe só o nome DNS do certificado, sem protocolo, porta ou caminho.")
    token_id = snapshot.text(data["token_id"], 200)
    secret = snapshot.text(data["secret"], 512)
    if not re.fullmatch(r"[^@!\s=]+@[^@!\s=]+![^@!\s=]+", token_id) or not secret.isascii():
        raise ReviewError("Confira o ID do token no formato usuário@domínio!nome e o segredo.")
    return dict(host=host, token_id=token_id, secret=secret)


class Queue:
    """One local user. A new review invalidates older tickets, including across tabs."""
    def __init__(self):
        self.lock = threading.Lock()
        self.pending = None
        self.session = None

    def discover(self, db, root, data):
        provider = data.get("provider")
        mode = data.get("mode")
        origin = ""
        if provider == "json":
            try:
                origin, items = snapshot.normalize(data["payload"], now())
            except (TypeError, KeyError, ValueError):
                raise ReviewError("Arquivo inválido. Use o modelo v1 e horários UTC válidos.") from None
            scope = make_scope(provider, origin)
        elif provider == "proxmox":
            if mode == "file":
                try:
                    config = json.loads((root / "local.json").read_text())
                except (OSError, ValueError):
                    raise ReviewError("Não foi possível ler a configuração local.") from None
            elif mode == "session" and self.session:
                config = self.session
            elif mode == "form":
                config = config_from_form(data)
            else:
                raise ReviewError("Conexão indisponível. Reabra a central e configure o acesso.")
            try:
                scope = make_scope(provider, config["host"].strip().lower())
                items = nodes(proxmox.collect(**config), now())
            except ssl.SSLCertVerificationError:
                raise ReviewError("Certificado não validado. Confira o nome DNS e a autoridade certificadora.") from None
            except PermissionError:
                raise ReviewError("Acesso recusado. Confira o token e a permissão de leitura dos nós.") from None
            except TimeoutError:
                raise ReviewError("Tempo de consulta esgotado. Nenhuma evidência foi alterada.") from None
            except Exception:
                raise ReviewError("Consulta sem resposta válida. Confira o endereço, o TLS e a configuração.") from None
        else:
            raise ReviewError("Conector indisponível.")
        with db:
            db.execute("BEGIN")
            rows = prepare(db, provider, scope, items, legacy=data.get("mode") == "file")
            before = revision(db)
        if provider == "proxmox" and mode == "form" and data.get("remember") is True:
            self.session = config
        ticket = secrets.token_urlsafe(24)
        self.pending = (ticket, time.monotonic() + 600, provider, scope, origin, rows, before)
        return dict(ticket=ticket, items=rows, origin=origin)

    def handle(self, db, root, data):
        with self.lock:
            action = data.get("action")
            if action == "disconnect":
                self.pending = self.session = None
                return {}
            if action == "discover":
                self.pending = None
                return self.discover(db, root, data)
            if action != "apply":
                raise ReviewError("Ação inválida.")
            if not self.pending or data.get("ticket") != self.pending[0]:
                raise ReviewError("Essa prévia não está mais ativa. Repita a consulta.")
            _, expiry, provider, scope, origin, rows, before = self.pending
            with db:
                db.execute("BEGIN IMMEDIATE")
                if time.monotonic() >= expiry or before != revision(db):
                    self.pending = None
                    raise ReviewError("A prévia venceu ou o inventário mudou. Repita a consulta.")
                commit(db, provider, scope, rows, data.get("selected"))
                if origin:
                    db.execute("INSERT OR IGNORE INTO origins VALUES(?,?)", (scope, origin))
            self.pending = None
            return dict(count=len(data["selected"]))


def revision(db):
    return (db.execute("SELECT * FROM items ORDER BY name").fetchall(),
            db.execute("SELECT * FROM bindings ORDER BY name").fetchall())
