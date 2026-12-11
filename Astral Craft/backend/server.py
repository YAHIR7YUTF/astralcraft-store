from datetime import datetime
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import sqlite3
import uuid

from config_backend import DB_PATH, HOST, PORT, compute_order_total


def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                nickname TEXT NOT NULL,
                edition TEXT NOT NULL,
                total REAL NOT NULL,
                items_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)


class AstralStoreHandler(BaseHTTPRequestHandler):
    def _set_headers(self, status=200):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_OPTIONS(self):
        self._set_headers(204)

    def do_GET(self):
        if self.path == "/api/status":
            self._set_headers(200)
            self.wfile.write(json.dumps({"status": "online", "network": "AstralCraft"}).encode())
            return

        if self.path == "/api/orders":
            with sqlite3.connect(DB_PATH) as conn:
                rows = conn.execute(
                    "SELECT id, nickname, edition, total, created_at FROM orders ORDER BY created_at DESC LIMIT 20"
                ).fetchall()
            orders = [
                {
                    "order_id": r[0],
                    "nickname": r[1],
                    "edition": r[2],
                    "total": r[3],
                    "created_at": r[4],
                }
                for r in rows
            ]
            self._set_headers(200)
            self.wfile.write(json.dumps({"orders": orders}).encode())
            return

        self._set_headers(404)
        self.wfile.write(json.dumps({"error": "Ruta no encontrada"}).encode())

    def do_POST(self):
        if self.path != "/api/orders":
            self._set_headers(404)
            self.wfile.write(json.dumps({"error": "Ruta no encontrada"}).encode())
            return

        content_length = int(self.headers.get("Content-Length", 0))
        payload = json.loads(self.rfile.read(content_length).decode("utf-8"))

        items = payload.get("items", [])
        total = compute_order_total(items, payload.get("coupon"))
        order_id = str(uuid.uuid4())[:8].upper()

        with sqlite3.connect(DB_PATH) as conn:
            conn.execute(
                "INSERT INTO orders (id, nickname, edition, total, items_json, created_at) VALUES (?, ?, ?, ?, ?, ?)",
                (
                    order_id,
                    payload.get("nickname", "Invitado"),
                    payload.get("edition", "JAVA"),
                    total,
                    json.dumps(items, ensure_ascii=False),
                    datetime.utcnow().isoformat(),
                ),
            )

        self._set_headers(201)
        self.wfile.write(json.dumps({"order_id": order_id, "total": total}).encode())


if __name__ == "__main__":
    init_db()
    print(f"API de AstralCraft corriendo en http://{HOST}:{PORT}")
    HTTPServer((HOST, PORT), AstralStoreHandler).serve_forever()