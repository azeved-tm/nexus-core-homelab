import json
import ssl
from http.client import HTTPSConnection


def normalize(payload):
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), list):
        raise ValueError("Resposta inválida")
    states = {"online": "Online", "offline": "Indisponível confirmado"}
    return [(row["node"], states.get(row.get("status"), "Não verificado"))
            for row in payload["data"]]


def collect(host, token_id, secret, ca=None):
    connection = HTTPSConnection(host, 8006, timeout=5,
                                 context=ssl.create_default_context(cafile=ca))
    try:
        connection.request("GET", "/api2/json/nodes", headers={
            "Authorization": f"PVEAPIToken={token_id}={secret}"})
        result = connection.getresponse()
        if result.status in (401, 403):
            raise PermissionError
        if result.status != 200:
            raise ValueError("Consulta recusada")
        body = result.read(1024 * 1024 + 1)
        if len(body) > 1024 * 1024:
            raise ValueError
        return normalize(json.loads(body))
    finally:
        connection.close()
