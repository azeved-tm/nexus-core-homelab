import io
import unittest
from unittest.mock import patch
import app


class Tests(unittest.TestCase):
    def setUp(self):
        self.db = app.sqlite3.connect(":memory:")
        app.initialize(self.db)
        self.addCleanup(self.db.close)

    def test_demo(self):
        rows = app.model(None, True)["rows"]
        self.assertEqual(len(rows), 12)
        self.assertEqual({r["source"] for r in rows}, {"Demonstração"})
        self.assertEqual({r["state"] for r in rows}, set(app.STATES))
        self.assertEqual(sum(r["parent"] == "Orion-02" for r in rows), 3)
        self.assertNotIn("Orion-02", app.page(self.db))

    def test_inventory(self):
        item = dict(name="Lua", kind="Host", team="Arte", state="Online")
        app.change(self.db, item)
        app.change(self.db, dict(item, name="<Sol>", kind="Serviço", parent="Lua"))
        app.change(self.db, dict(item, action="group", team="Luz"))
        html = app.page(self.db)
        for value in ("Luz", "Serviço", "&lt;Sol&gt;", "Manual", "UTC"):
            self.assertIn(value, html)
        with self.assertRaises(ValueError):
            app.change(self.db, dict(item, name="Mar", parent="Lua"))

    def test_edit_preserves_evidence(self):
        item = dict(name="Lago", kind="Serviço", team="Arte", state="Online")
        app.change(self.db, item)
        app.change(self.db, dict(item, name="Lua", kind="Host"))
        self.db.execute("UPDATE items SET stamp='anterior'")
        app.change(self.db, dict(name="Lago", action="edit", team="Arte", parent="Lua", icon="cloud"))
        app.change(self.db, dict(name="Arte", action="rename", team="Luz"))
        rows = app.model(self.db)["rows"]
        self.assertEqual([r["team"] for r in rows], ["Luz", "Luz"])
        self.assertEqual(rows[0]["stamp"], "anterior")
        self.assertEqual(rows[0]["icon"], "cloud")
        self.assertEqual(rows[0]["parent"], "Lua")
        with self.assertRaises(ValueError):
            app.change(self.db, dict(item, action="edit", parent="Lago"))
        with self.assertRaises(ValueError):
            app.change(self.db, dict(item, action="edit", icon="desconhecido"))

    def test_upgrade(self):
        self.db.execute("DROP TABLE items")
        self.db.execute("CREATE TABLE items(name,kind,team,parent,state,source,stamp)")
        self.db.execute("INSERT INTO items VALUES('Lua','Host','Arte','','Online','Manual','antes')")
        app.initialize(self.db)
        app.initialize(self.db)
        self.assertEqual(app.model(self.db)["rows"][0]["stamp"], "antes")

    @patch("connectors.proxmox.HTTPSConnection")
    def test_read(self, connection):
        client = connection.return_value
        response = io.BytesIO((app.ROOT / "fixtures/proxmox.json").read_bytes())
        response.status = 200
        client.getresponse.return_value = response
        rows = app.proxmox.collect("Lua", "", "")
        self.assertEqual([state for _, state in rows], app.STATES[1:] + app.STATES[:1])
        self.assertTrue(connection.call_args.kwargs["context"].check_hostname)
        self.assertEqual(client.request.call_args.args, ("GET", "/api2/json/nodes"))
        response.status = 302
        with self.assertRaises(ValueError):
            app.proxmox.collect("Lua", "", "")
