# from flask import Flask, jsonify

# app = Flask(__name__)

# @app.route("/", methods=["GET"])
# def home():
#     return jsonify({
#         "message": "Campus Equipment Lending System API is running!"
#     })

# if __name__ == "__main__":
#     app.run(debug=True)


from flask import Flask, jsonify, request
from flask_cors import CORS
from flask import send_from_directory
import os
from datetime import date
from data import equipment, users, borrowings

app = Flask(__name__)
CORS(app)

# =====================================
# HOME
# =====================================


@app.route("/", methods=["GET"])
def home():
    return send_from_directory(
        os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend"),
        "index.html",
    )


@app.route("/<path:filename>")
def frontend_files(filename):
    frontend_folder = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "..", "frontend"
    )

    return send_from_directory(frontend_folder, filename)


# =====================================
# EQUIPMENT API
# =====================================


@app.route("/api/equipment", methods=["GET"])
def get_equipment():
    return jsonify(equipment)


@app.route("/api/equipment", methods=["POST"])
def add_equipment():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")
    name = data.get("name")
    category = data.get("category")
    quantity = data.get("quantity")

    admin = next(
        (u for u in users if u["id"] == admin_id and u["role"] == "admin"), None
    )

    if not admin:
        return jsonify({"message": "Admin access required"}), 403

    if not name or not category or quantity is None:
        return jsonify({"message": "All fields are required"}), 400

    if isinstance(quantity, bool) or not isinstance(quantity, int) or quantity < 0:
        return jsonify({"message": "Quantity must be a non-negative integer"}), 400

    new_equipment = {
        "id": max([item["id"] for item in equipment], default=0) + 1,
        "name": name,
        "category": category,
        "quantity": quantity,
        "available": quantity,
        "status": "Available" if quantity > 0 else "Unavailable",
    }

    equipment.append(new_equipment)

    return (
        jsonify(
            {"message": "Equipment added successfully", "equipment": new_equipment}
        ),
        201,
    )


@app.route("/api/equipment/<int:equipment_id>", methods=["PUT"])
def update_equipment(equipment_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")

    admin = next(
        (u for u in users if u["id"] == admin_id and u["role"] == "admin"), None
    )

    if not admin:
        return jsonify({"message": "Admin access required"}), 403

    item = next((e for e in equipment if e["id"] == equipment_id), None)

    if not item:
        return jsonify({"message": "Equipment not found"}), 404

    name = data.get("name", item["name"])
    category = data.get("category", item["category"])
    quantity = data.get("quantity", item["quantity"])

    if not name or not category:
        return jsonify({"message": "Name and category cannot be empty"}), 400

    borrowed = item["quantity"] - item["available"]

    if (
        isinstance(quantity, bool)
        or not isinstance(quantity, int)
        or quantity < borrowed
    ):
        return (
            jsonify(
                {
                    "message": "Invalid quantity. Quantity cannot be lower than borrowed stock."
                }
            ),
            400,
        )

    item["name"] = name
    item["category"] = category
    item["quantity"] = quantity
    item["available"] = quantity - borrowed
    item["status"] = "Available" if item["available"] > 0 else "Unavailable"

    return (
        jsonify({"message": "Equipment updated successfully", "equipment": item}),
        200,
    )


# =====================================
# USER API
# =====================================


@app.route("/api/users", methods=["GET"])
def get_users():
    user_list = []

    for user in users:
        user_list.append(
            {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "role": user["role"],
            }
        )

    return jsonify(user_list)


# =====================================
# BORROWING API
# =====================================


@app.route("/api/borrowings", methods=["GET"])
def get_borrowings():
    return jsonify(borrowings)


@app.route("/api/borrowings", methods=["POST"])
def create_borrowing():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    user_id = data.get("user_id")
    equipment_id = data.get("equipment_id")
    return_date = data.get("return_date")

    if not user_id or not equipment_id or not return_date:
        return jsonify({"message": "All fields are required"}), 400

    user = next((u for u in users if u["id"] == user_id), None)

    if not user or user["role"] != "mahasiswa":
        return jsonify({"message": "Invalid student account"}), 404

    item = next((e for e in equipment if e["id"] == equipment_id), None)

    if not item:
        return jsonify({"message": "Equipment not found"}), 404

    if item["available"] <= 0:
        return jsonify({"message": "Equipment is unavailable"}), 400

    try:
        date.fromisoformat(return_date)
    except (ValueError, TypeError):
        return jsonify({"message": "Invalid return date format. Use YYYY-MM-DD"}), 400

    new_borrowing = {
        "id": max([b["id"] for b in borrowings], default=0) + 1,
        "user_id": user_id,
        "equipment_id": equipment_id,
        "borrow_date": date.today().isoformat(),
        "return_date": return_date,
        "status": "Pending",
    }

    borrowings.append(new_borrowing)

    return (
        jsonify(
            {
                "message": "Borrowing request submitted successfully",
                "borrowing": new_borrowing,
            }
        ),
        201,
    )


# =====================================
# APPROVE / REJECT BORROWING API
# =====================================


@app.route("/api/borrowings/<int:borrowing_id>/status", methods=["PUT"])
def update_borrowing_status(borrowing_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")
    new_status = data.get("status")

    admin = next((u for u in users if u["id"] == admin_id), None)

    if not admin or admin["role"] != "admin":
        return jsonify({"message": "Admin access required"}), 403

    if new_status not in ["Approved", "Rejected"]:
        return jsonify({"message": "Invalid status"}), 400

    borrowing = next((b for b in borrowings if b["id"] == borrowing_id), None)

    if not borrowing:
        return jsonify({"message": "Borrowing not found"}), 404

    if borrowing["status"] != "Pending":
        return jsonify({"message": "Borrowing has already been processed"}), 400

    if new_status == "Approved":
        item = next(
            (e for e in equipment if e["id"] == borrowing["equipment_id"]), None
        )

        if not item or item["available"] <= 0:
            return jsonify({"message": "Equipment is unavailable"}), 400

        item["available"] -= 1
        item["status"] = "Available" if item["available"] > 0 else "Unavailable"

    borrowing["status"] = new_status

    return (
        jsonify(
            {
                "message": f"Borrowing {new_status.lower()} successfully",
                "borrowing": borrowing,
            }
        ),
        200,
    )


# =====================================
# RETURN EQUIPMENT API
# =====================================


@app.route("/api/borrowings/<int:borrowing_id>/return", methods=["PUT"])
def return_equipment(borrowing_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")

    admin = next((u for u in users if u["id"] == admin_id), None)

    if not admin or admin["role"] != "admin":
        return jsonify({"message": "Admin access required"}), 403

    borrowing = next((b for b in borrowings if b["id"] == borrowing_id), None)

    if not borrowing:
        return jsonify({"message": "Borrowing not found"}), 404

    if borrowing["status"] != "Approved":
        return jsonify({"message": "Only approved borrowings can be returned"}), 400

    item = next((e for e in equipment if e["id"] == borrowing["equipment_id"]), None)

    if not item:
        return jsonify({"message": "Equipment not found"}), 404

    if item["available"] >= item["quantity"]:
        return jsonify({"message": "Equipment stock is already full"}), 400

    item["available"] += 1
    item["status"] = "Available" if item["available"] > 0 else "Unavailable"

    borrowing["status"] = "Returned"

    return (
        jsonify(
            {
                "message": "Equipment returned successfully",
                "borrowing": borrowing,
                "equipment": item,
            }
        ),
        200,
    )


# =====================================
# REGISTER API
# =====================================


@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    if any(user["email"] == email for user in users):
        return jsonify({"message": "Email already registered"}), 409

    new_user = {
        "id": max([user["id"] for user in users], default=0) + 1,
        "name": name,
        "email": email,
        "password": password,
        "role": "mahasiswa",
    }

    users.append(new_user)

    return (
        jsonify(
            {
                "message": "Registration successful",
                "user": {
                    "id": new_user["id"],
                    "name": new_user["name"],
                    "email": new_user["email"],
                    "role": new_user["role"],
                },
            }
        ),
        201,
    )


# =====================================
# CREATE USER API
# =====================================


@app.route("/api/users", methods=["POST"])
def add_user():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    # Validate admin
    admin = next(
        (u for u in users if u["id"] == admin_id and u["role"] == "admin"), None
    )

    if not admin:
        return jsonify({"message": "Admin access required"}), 403

    # Validate required fields
    if not name or not email or not password or not role:
        return jsonify({"message": "All fields are required"}), 400

    # Validate role
    if role not in ["admin", "mahasiswa"]:
        return jsonify({"message": "Invalid user role"}), 400

    # Check duplicate email
    if any(user["email"] == email for user in users):
        return jsonify({"message": "Email already registered"}), 409

    # Create new user
    new_user = {
        "id": max([user["id"] for user in users], default=0) + 1,
        "name": name,
        "email": email,
        "password": password,
        "role": role,
    }

    users.append(new_user)

    return (
        jsonify(
            {
                "message": "User added successfully",
                "user": {
                    "id": new_user["id"],
                    "name": new_user["name"],
                    "email": new_user["email"],
                    "role": new_user["role"],
                },
            }
        ),
        201,
    )


# =====================================
# UPDATE USER API
# =====================================


@app.route("/api/users/<int:user_id>", methods=["PUT"])
def update_user(user_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")

    # Validate admin
    admin = next(
        (u for u in users if u["id"] == admin_id and u["role"] == "admin"), None
    )

    if not admin:
        return jsonify({"message": "Admin access required"}), 403

    # Find user
    user = next((u for u in users if u["id"] == user_id), None)

    if not user:
        return jsonify({"message": "User not found"}), 404

    name = data.get("name", user["name"])
    email = data.get("email", user["email"])
    password = data.get("password", user["password"])
    role = data.get("role", user["role"])

    # Validate fields
    if not name or not email or not password:
        return jsonify({"message": "Name, email, and password are required"}), 400

    if role not in ["admin", "mahasiswa"]:
        return jsonify({"message": "Invalid user role"}), 400

    # Check duplicate email
    if any(u["email"] == email and u["id"] != user_id for u in users):
        return jsonify({"message": "Email already registered"}), 409

    # Update user data
    user["name"] = name
    user["email"] = email
    user["password"] = password
    user["role"] = role

    return (
        jsonify(
            {
                "message": "User updated successfully",
                "user": {
                    "id": user["id"],
                    "name": user["name"],
                    "email": user["email"],
                    "role": user["role"],
                },
            }
        ),
        200,
    )


# =====================================
# DELETE USER API
# =====================================


@app.route("/api/users/<int:user_id>", methods=["DELETE"])
def delete_user(user_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")

    # Validate admin
    admin = next(
        (u for u in users if u["id"] == admin_id and u["role"] == "admin"), None
    )

    if not admin:
        return jsonify({"message": "Admin access required"}), 403

    # Find user
    user = next((u for u in users if u["id"] == user_id), None)

    if not user:
        return jsonify({"message": "User not found"}), 404

    # Prevent admin from deleting their own account
    if user["id"] == admin_id:
        return jsonify({"message": "You cannot delete your own account"}), 400

    # Prevent deletion if user has active borrowings
    active_borrowings = [
        borrowing
        for borrowing in borrowings
        if borrowing["user_id"] == user_id
        and borrowing["status"] in ["Pending", "Approved"]
    ]

    if active_borrowings:
        return jsonify({"message": "Cannot delete user with active borrowings"}), 400

    users.remove(user)

    return jsonify({"message": "User deleted successfully", "user_id": user_id}), 200


# =====================================
# LOGIN API
# =====================================


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "Email and password are required"}), 400

    for user in users:
        if user["email"] == email and user["password"] == password:
            return (
                jsonify(
                    {
                        "message": "Login successful",
                        "user": {
                            "id": user["id"],
                            "name": user["name"],
                            "email": user["email"],
                            "role": user["role"],
                        },
                    }
                ),
                200,
            )

    return jsonify({"message": "Invalid email or password"}), 401


@app.route("/api/equipment/<int:equipment_id>", methods=["DELETE"])
def delete_equipment(equipment_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Request data is required"}), 400

    admin_id = data.get("admin_id")

    # Validate admin
    admin = next(
        (u for u in users if u["id"] == admin_id and u["role"] == "admin"), None
    )

    if not admin:
        return jsonify({"message": "Admin access required"}), 403

    # Find equipment
    item = next((e for e in equipment if e["id"] == equipment_id), None)

    if not item:
        return jsonify({"message": "Equipment not found"}), 404

    # Prevent deletion if equipment is currently borrowed
    borrowed = item["quantity"] - item["available"]

    if borrowed > 0:
        return (
            jsonify({"message": "Cannot delete equipment while it is being borrowed"}),
            400,
        )

    # Delete equipment
    equipment.remove(item)

    return (
        jsonify({"message": "Equipment deleted successfully", "equipment": item}),
        200,
    )


# =====================================
# RUN SERVER
# =====================================

if __name__ == "__main__":
    app.run(debug=True)
