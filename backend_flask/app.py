import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId

# --- Config ---
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "aquarium_shop")

# --- App & DB ---
app = Flask(__name__)
CORS(app)  
client = MongoClient(MONGODB_URI)
db = client[DB_NAME]
fish_col = db["fish"]             
acc_col = db["accessories"]        
# --- Utils ---
def to_json(doc):
    """Chuyển ObjectId -> str để trả JSON."""
    if not doc:
        return None
    doc = dict(doc)
    doc["id"] = str(doc.pop("_id"))
    return doc

def oid(id_str):
    """Chuyển string -> ObjectId (an toàn)."""
    try:
        return ObjectId(id_str)
    except Exception:
        return None

# --- Healthcheck ---
@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})

# ================== FISH ==================
@app.get("/api/fish")
def list_fish():
    items = [to_json(x) for x in fish_col.find().sort("_id", -1)]
    return jsonify(items)

@app.post("/api/fish")
def create_fish():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    species = (data.get("species") or "").strip()
    price = float(data.get("price") or 0)

    if not name or not species:
        return jsonify({"error": "name và species là bắt buộc"}), 400

    res = fish_col.insert_one({"name": name, "species": species, "price": price})
    doc = fish_col.find_one({"_id": res.inserted_id})
    return jsonify(to_json(doc)), 201

@app.put("/api/fish/<id>")
def update_fish(id):
    _id = oid(id)
    if not _id:
        return jsonify({"error": "id không hợp lệ"}), 400
    data = request.get_json() or {}
    update = {}
    if "name" in data: update["name"] = (data["name"] or "").strip()
    if "species" in data: update["species"] = (data["species"] or "").strip()
    if "price" in data:
        try:
            update["price"] = float(data["price"])
        except Exception:
            pass
    if not update:
        return jsonify({"error": "không có trường để cập nhật"}), 400

    fish_col.update_one({"_id": _id}, {"$set": update})
    doc = fish_col.find_one({"_id": _id})
    if not doc:
        return jsonify({"error": "không tìm thấy"}), 404
    return jsonify(to_json(doc))

@app.delete("/api/fish/<id>")
def delete_fish(id):
    _id = oid(id)
    if not _id:
        return jsonify({"error": "id không hợp lệ"}), 400
    res = fish_col.delete_one({"_id": _id})
    if res.deleted_count == 0:
        return jsonify({"error": "không tìm thấy"}), 404
    return jsonify({"status": "deleted"})

# ================== ACCESSORIES ==================
@app.get("/api/accessories")
def list_acc():
    items = [to_json(x) for x in acc_col.find().sort("_id", -1)]
    return jsonify(items)

@app.post("/api/accessories")
def create_acc():
    data = request.get_json() or {}
    name = (data.get("name") or "").strip()
    category = (data.get("category") or "").strip()
    price = float(data.get("price") or 0)

    if not name or not category:
        return jsonify({"error": "name và category là bắt buộc"}), 400

    res = acc_col.insert_one({"name": name, "category": category, "price": price})
    doc = acc_col.find_one({"_id": res.inserted_id})
    return jsonify(to_json(doc)), 201

@app.put("/api/accessories/<id>")
def update_acc(id):
    _id = oid(id)
    if not _id:
        return jsonify({"error": "id không hợp lệ"}), 400
    data = request.get_json() or {}
    update = {}
    if "name" in data: update["name"] = (data["name"] or "").strip()
    if "category" in data: update["category"] = (data["category"] or "").strip()
    if "price" in data:
        try:
            update["price"] = float(data["price"])
        except Exception:
            pass
    if not update:
        return jsonify({"error": "không có trường để cập nhật"}), 400

    acc_col.update_one({"_id": _id}, {"$set": update})
    doc = acc_col.find_one({"_id": _id})
    if not doc:
        return jsonify({"error": "không tìm thấy"}), 404
    return jsonify(to_json(doc))

@app.delete("/api/accessories/<id>")
def delete_acc(id):
    _id = oid(id)
    if not _id:
        return jsonify({"error": "id không hợp lệ"}), 400
    res = acc_col.delete_one({"_id": _id})
    if res.deleted_count == 0:
        return jsonify({"error": "không tìm thấy"}), 404
    return jsonify({"status": "deleted"})

# --- Run ---
if __name__ == "__main__":
    app.run(debug=True)
