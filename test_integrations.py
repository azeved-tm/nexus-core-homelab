"""Contract tests with in-memory SQLite and entirely simulated responses."""
import json
import sqlite3
import ssl
import unittest
from unittest.mock import patch

import app
from connectors import discovery


class ReviewTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.addCleanup(self.db.close)
        app.initialize(self.db)
        self.queue = discovery.Queue()
        self.payload = app.sample_file()
        self.form = dict(action="discover", provider="proxmox", mode="form",
                         host="amostra.invalid", token_id="leitura@demo!nuvem",
                         secret="valor-ficticio")
        stub = patch("connectors.proxmox.collect", return_value=[
            ("Nuvem", "Online"), ("Papel", "Indisponível confirmado")])
        self.collect = stub.start()
        self.addCleanup(stub.stop)

    def send(self, **data):
        return self.queue.handle(self.db, app.ROOT, data)

    def load(self):
        return self.send(action="discover", provider="json", payload=self.payload)

    def apply(self, result, *indices):
        self.send(action="apply", ticket=result["ticket"], selected=list(indices))

    def inventory(self):
        return app.model(self.db)["rows"]

    def test_preview_select_and_replay(self):
        preview = self.send(**self.form)
        self.assertNotIn(self.form["secret"], json.dumps(preview))
        self.assertIsNone(self.queue.session)
        self.assertEqual(self.inventory(), [])
        self.apply(preview, 0)
        self.assertEqual([r["name"] for r in self.inventory()], ["PVE / Nuvem"])
        with self.assertRaises(discovery.ReviewError):
            self.apply(preview, 1)
        self.collect.assert_called_once()

    def test_refresh_and_missing(self):
        self.apply(self.send(**self.form), 0)
        with self.db:
            app.change(self.db, dict(name="PVE / Nuvem", action="edit", team="Luz", state="Não verificado"))
        self.assertEqual(self.inventory()[0]["state"], "Online")
        self.collect.return_value = []
        preview = self.send(**self.form)
        self.assertEqual(preview["items"][0]["status"], "missing")
        self.assertEqual(self.inventory()[0]["state"], "Online")
        self.apply(preview, 0)
        self.assertEqual(self.inventory()[0]["state"], "Não verificado")
        self.assertEqual(self.inventory()[0]["team"], "Luz")

    def test_legacy_config_read_only(self):
        with self.db:
            self.db.execute("INSERT INTO items VALUES('PVE / Nuvem','Host','Grupo','','Online','Proxmox','2020',NULL)")
        config = {k:self.form[k] for k in ("host", "token_id", "secret")}
        with patch("pathlib.Path.read_text", return_value=json.dumps(config)):
            result = self.send(action="discover", provider="proxmox", mode="file", host="alterado.invalid")
        self.collect.assert_called_once_with(**config)
        self.assertEqual(result["items"][0]["status"], "update")
        self.apply(result, 0)
        self.assertEqual(len(self.inventory()), 1)
        self.assertEqual(self.inventory()[0]["team"], "Grupo")

    def test_volatile_session_and_clear(self):
        self.send(**self.form, remember=True)
        self.assertNotIn(self.form["secret"], app.page(self.db))
        preview = self.send(action="discover", provider="proxmox", mode="session", host="alterado.invalid")
        self.assertEqual(self.collect.call_args.kwargs["host"], self.form["host"])
        self.send(action="disconnect")
        self.assertIsNone(self.queue.session)
        with self.assertRaises(discovery.ReviewError):
            self.apply(preview, 0)
        with self.assertRaises(discovery.ReviewError):
            self.send(action="discover", provider="proxmox", mode="session")

    def test_tls_and_other_errors_never_import(self):
        for exc in (PermissionError, TimeoutError, ssl.SSLCertVerificationError, OSError):
            with self.subTest(exc=exc):
                self.collect.side_effect = exc(self.form["secret"])
                with self.assertRaises(discovery.ReviewError) as cm:
                    self.send(**self.form, remember=True)
                self.assertNotIn(self.form["secret"], str(cm.exception))
                self.assertIsNone(self.queue.session)
                self.assertEqual(self.inventory(), [])

    def test_invalid_target(self):
        for host in ("https://amostra.invalid", "amostra:8006", "amostra/rota", "u@amostra"):
            with self.assertRaises(discovery.ReviewError):
                self.send(**dict(self.form, host=host))
        self.collect.assert_not_called()

    def test_atomic_dependencies(self):
        preview = self.load()
        with self.assertRaises(discovery.ReviewError):
            self.apply(preview, 1)
        self.assertFalse(self.inventory())
        self.apply(preview, 1, 0)
        self.assertEqual(len(self.inventory()), 2)
        self.assertEqual(self.inventory()[1]["parent"], "Aurora-04")
        self.assertEqual(self.inventory()[1]["source"], "JSON")
        self.assertEqual(self.inventory()[1]["origin"], "Estúdio Aurora")
        self.apply(self.load(), 2)
        self.assertEqual(len(self.inventory()), 3)
        self.collect.assert_not_called()

    def test_stable_id_and_stale_evidence(self):
        self.apply(self.load(), 0)
        self.payload["items"][0]["name"] = "Novo nome"
        self.payload["items"][0]["team"] = "Novo grupo"
        self.payload["items"][0]["stamp"] = "2026-04-12T10:21:00Z"
        self.apply(self.load(), 0)
        self.assertEqual(len(self.inventory()), 1)
        self.assertEqual(self.inventory()[0]["name"], "Aurora-04")
        self.assertEqual(self.inventory()[0]["team"], "Estúdio")
        self.payload["items"][0]["stamp"] = "2026-04-12T10:19:00Z"
        review = self.load()
        self.assertEqual(review["items"][0]["status"], "older")
        with self.assertRaises(discovery.ReviewError):
            self.apply(review, 0)

    def test_conflict_never_overwrites_manual(self):
        with self.db:
            app.change(self.db, dict(name="aurora-04", kind="Host", team="Luz", state="Online"))
        result = self.load()
        self.assertEqual([r["status"] for r in result["items"]], ["conflict"] * 3)
        with self.assertRaises(discovery.ReviewError):
            self.apply(result, 0)
        self.assertEqual(self.inventory()[0]["source"], "Manual")

    def test_malformed_snapshot(self):
        for change in (dict(icon="bad"), dict(team=""), dict(parent_id="missing"),
                       dict(stamp="2099-12-01T10:00:00Z"), dict(id="aurora"), dict(extra="?")):
            with self.subTest(fields=change):
                self.payload=app.sample_file()
                self.payload["items"][1].update(change)
                with self.assertRaises(discovery.ReviewError):
                    self.load()
        self.assertEqual(self.inventory(), [])

    def test_expiry_tampering_and_concurrent_edit(self):
        review = self.load()
        for indices in ([], [False], [-1], [3], [0,0], ["0"]):
            with self.assertRaises(discovery.ReviewError):
                self.apply(review,*indices)
        with patch("connectors.discovery.time.monotonic",return_value=float("inf")):
            with self.assertRaises(discovery.ReviewError):
                self.apply(review,0)
        review=self.load()
        with self.db:
            app.change(self.db, dict(name="Teste", kind="Host", team="Teste", state="Online"))
        with self.assertRaises(discovery.ReviewError):
            self.apply(review,0)
        self.assertEqual(len(self.inventory()),1)

    def test_rejects_other_sources(self):
        with self.assertRaises(discovery.ReviewError):
            self.send(action="discover", provider="docker")
        self.collect.assert_not_called()
