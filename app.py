from flask import Flask, render_template, abort, jsonify, request
import json
import sqlite3
from pathlib import Path
from datetime import datetime

app = Flask(__name__)
ROOT = Path(__file__).resolve().parent
DB_PATH = ROOT / "reviews.db"
with open(ROOT / "products.json", encoding="utf-8") as file:
    PRODUCTS = json.load(file)
PRODUCT_SLUGS = {p["slug"] for p in PRODUCTS}


def get_db():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_reviews_db():
    with get_db() as db:
        db.execute("""CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_slug TEXT NOT NULL,
            customer_name TEXT NOT NULL,
            rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
            comment TEXT NOT NULL,
            created_at TEXT NOT NULL
        )""")


init_reviews_db()

@app.route("/")
def catalog():
    creators = sorted({p.get("creator", p["brand"]) for p in PRODUCTS})
    return render_template("catalog.html", products=PRODUCTS, creators=creators)

@app.route("/perfume/<slug>")
def perfume_detail(slug):
    product = next((p for p in PRODUCTS if p["slug"] == slug), None)
    if product is None:
        abort(404)
    return render_template("detail.html", product=product)

@app.route("/api/products")
def api_products():
    return jsonify(PRODUCTS)

@app.route("/api/reviews/<slug>", methods=["GET", "POST"])
def product_reviews(slug):
    if slug not in PRODUCT_SLUGS:
        abort(404)
    if request.method == "GET":
        with get_db() as db:
            rows = db.execute(
                "SELECT customer_name, rating, comment, created_at FROM reviews WHERE product_slug = ? ORDER BY id DESC",
                (slug,)
            ).fetchall()
        return jsonify([{"name": row["customer_name"], "rating": row["rating"],
                         "comment": row["comment"], "date": row["created_at"]} for row in rows])

    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()[:40]
    comment = str(data.get("comment", "")).strip()[:500]
    try:
        rating = int(data.get("rating", 0))
    except (TypeError, ValueError):
        rating = 0
    if not name or not comment or rating not in range(1, 6):
        return jsonify({"error": "Completa el nombre, la calificación y el comentario."}), 400
    date = datetime.now().strftime("%d/%m/%Y")
    with get_db() as db:
        db.execute(
            "INSERT INTO reviews (product_slug, customer_name, rating, comment, created_at) VALUES (?, ?, ?, ?, ?)",
            (slug, name, rating, comment, date)
        )
    return jsonify({"ok": True, "message": "Reseña publicada."}), 201

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
