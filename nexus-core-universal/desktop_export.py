"""Cópia local do inventário NEXUS CORE 0.2 para o Android."""
import argparse
from contextlib import closing
from datetime import datetime
import hashlib
import json
import os
from pathlib import Path
import sqlite3


def export(database, origin):
    if not origin.isprintable() or not 1 <= len(origin.strip()) <= 80:
        raise ValueError('Use uma origem curta, com até 80 caracteres.')
    with closing(sqlite3.connect(database.resolve().as_uri()+'?mode=ro', uri=True)) as db:
        db.execute('PRAGMA query_only=ON')
        data = db.execute("""SELECT name,kind,team,parent,state,stamp,icon
                              FROM items ORDER BY name LIMIT 251""").fetchall()
    if not 1 <= len(data) <= 250:
        raise ValueError('O inventário deve conter de 1 a 250 itens.')
    keys = {r[0]: hashlib.sha256(r[0].encode('utf-8')).hexdigest() for r in data}
    items = []
    for name, kind, team, parent, state, stamp, icon in data:
        instant = datetime.strptime(stamp, '%Y-%m-%d %H:%M:%S UTC')
        # O prefixo PVE / é reservado ao conector direto no computador.
        label = 'PVE · '+name[6:] if name.casefold().startswith('pve / ') else name
        item = dict(id=keys[name], name=label, team=team, kind=kind, state=state,
                    stamp=instant.strftime('%Y-%m-%dT%H:%M:%SZ'))
        if parent:
            item['parent_id'] = keys[parent]
        if kind == 'Serviço':
            item['icon'] = icon or 'box'
        items.append(item)
    payload = dict(version=1, origin=origin.strip(), items=items)
    body = json.dumps(payload, ensure_ascii=False, indent=2).encode('utf-8')
    if len(body) > 255 * 1024:
        raise ValueError('O arquivo ultrapassa 255 KiB.')
    return body


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('database', type=Path, help='Caminho para local.db')
    parser.add_argument('output', type=Path, help='Arquivo JSON novo')
    parser.add_argument('--origem', required=True, help='Use sempre o mesmo nome para esta base')
    args = parser.parse_args()
    try:
        body = export(args.database, args.origem)
        with os.fdopen(
                os.open(args.output, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600), 'wb') as f:
            f.write(body)
    except FileExistsError:
        parser.error('O destino já existe. Escolha um nome novo.')
    except (ValueError, KeyError, TypeError, sqlite3.Error, OSError):
        parser.error('Confira a base 0.2, a origem, o destino e os limites de 250 itens e 255 KiB.')
    print('Arquivo criado. Guarde a cópia em local privado.')
