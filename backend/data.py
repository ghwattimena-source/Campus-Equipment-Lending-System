
# =====================================
# USER DATA
# =====================================

users = [
    {
        "id": 1,
        "name": "Admin",
        "email": "admin@campus.ac.id",
        "password": "admin123",
        "role": "admin"
    },
    {
        "id": 2,
        "name": "Student",
        "email": "student@campus.ac.id",
        "password": "student123",
        "role": "mahasiswa"
    }
]


# =====================================
# EQUIPMENT DATA
# =====================================

equipment = [
    {
        "id": 1,
        "name": "Projector",
        "category": "Electronics",
        "quantity": 5,
        "available": 3,
        "status": "Available"
    },
    {
        "id": 2,
        "name": "Laptop",
        "category": "Electronics",
        "quantity": 10,
        "available": 7,
        "status": "Available"
    },
    {
        "id": 3,
        "name": "Camera",
        "category": "Multimedia",
        "quantity": 4,
        "available": 0,
        "status": "Unavailable"
    }
]


# =====================================
# BORROWING DATA
# =====================================

borrowings = [
    {
        "id": 1,
        "user_id": 2,
        "equipment_id": 1,
        "borrow_date": "2026-12-09",
        "return_date": "2026-12-12",
        "status": "Pending"
    },
    {
        "id": 2,
        "user_id": 2,
        "equipment_id": 2,
        "borrow_date": "2026-12-05",
        "return_date": "2026-12-08",
        "status": "Approved"
    }
]