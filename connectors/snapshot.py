"""Import a bounded snapshot. No requests, file paths or commands from the payload."""
from datetime import datetime, timezone
import re

STATES = ["Não verificado", "Online", "Indisponível confirmado"]
ICONS = {"box", "globe", "network", "shield", "folder", "database", "cloud", "play", "image", "music"}
MAX_ITEMS = 250


def text(value, limit=80):
    if not isinstance(value, str) or not value.strip() or not value.isprintable() or len(value) > limit:
        raise ValueError
    return value.strip()


def timestamp(value, now):
    if not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", text(value)):
        raise ValueError
    dt = datetime.strptime(value, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
    result = dt.strftime("%Y-%m-%d %H:%M:%S UTC")
    if result > now:
        raise ValueError
    return result


def normalize(payload, now):
    if not isinstance(payload, dict) or set(payload) != {"version", "origin", "items"}:
        raise ValueError
    items = payload["items"]
    if type(payload['version']) is not int or payload['version'] != 1 or not isinstance(items, list) or not 1 <= len(items) <= MAX_ITEMS:
        raise ValueError
    origin = text(payload["origin"])
    fields = {"id", "kind", "name", "team", "parent_id", "state", "stamp", "icon"}
    result = []
    for item in items:
        if not isinstance(item, dict) or set(item) - fields:
            raise ValueError
        name, kind = text(item["name"]), item["kind"]
        state, icon = item.get("state", STATES[0]), item.get("icon", "box")
        if kind not in ("Host", "Serviço") or state not in STATES or icon not in ICONS:
            raise ValueError
        if name.casefold().startswith("pve / ") or (kind == "Host" and "parent_id" in item):
            raise ValueError
        stamp = now if state == STATES[0] and "stamp" not in item else timestamp(item["stamp"], now)
        result.append(dict(key=text(item["id"]), name=name, kind=kind, team=text(item["team"]),
                           state=state, stamp=stamp, icon=icon if kind == "Serviço" else "server",
                           parentKey=text(item["parent_id"]) if "parent_id" in item else ""))
    return origin, result
