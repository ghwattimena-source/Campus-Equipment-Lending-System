
const userData = localStorage.getItem("user");

if (!userData) {
    window.location.href = "index.html";
}

const user = JSON.parse(userData);

// Halaman peminjaman hanya untuk mahasiswa
if (user && user.role !== "mahasiswa") {
    alert("This page is only available for students.");
    window.location.href = "dashboard.html";
}

const equipmentSelect = document.getElementById("equipmentSelect");
const borrowMessage = document.getElementById("borrowMessage");

// Mengambil daftar barang dari backend
async function loadAvailableEquipment() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/equipment"
        );

        if (!response.ok) {
            throw new Error("Failed to load equipment");
        }

        const result = await response.json();

        const equipmentList = Array.isArray(result)
            ? result
            : result.equipment || result.data || [];

        // Hanya menampilkan barang yang masih tersedia
        const availableEquipment = equipmentList.filter(
            item => item.available > 0
        );

        equipmentSelect.innerHTML = "";

        if (availableEquipment.length === 0) {
            equipmentSelect.innerHTML =
                '<option value="">No equipment available</option>';
            return;
        }

        equipmentSelect.innerHTML =
            '<option value="">-- Select Equipment --</option>';

        availableEquipment.forEach(item => {
            const option = document.createElement("option");

            option.value = item.id;
            option.textContent =
                `${item.name} (${item.available} available)`;

            equipmentSelect.appendChild(option);
        });

    } catch (error) {
        equipmentSelect.innerHTML =
            '<option value="">Failed to load equipment</option>';

        borrowMessage.textContent = error.message;
        console.error("Load equipment error:", error);
    }
}

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});

// Jalankan ketika halaman dibuka
if (user && user.role === "mahasiswa") {
    loadAvailableEquipment();
}

// Submit borrowing request
document.getElementById("borrowForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const equipmentId = equipmentSelect.value;
    const borrowDate = document.getElementById("borrowDate").value;
    const returnDate = document.getElementById("returnDate").value;

    if (!equipmentId) {
        borrowMessage.textContent = "Please select equipment.";
        return;
    }

    if (returnDate < borrowDate) {
        borrowMessage.textContent =
            "Return date cannot be earlier than borrow date.";
        return;
    }

    const borrowingData = {
        user_id: user.id,
        equipment_id: Number(equipmentId),
        borrow_date: borrowDate,
        return_date: returnDate
    };

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/borrowings",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(borrowingData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Failed to submit borrowing request."
            );
        }

        borrowMessage.textContent =
            "Borrowing request submitted successfully! Status: Pending";

        borrowMessage.style.color = "green";

        document.getElementById("borrowForm").reset();

        await loadAvailableEquipment();

    } catch (error) {
        borrowMessage.textContent = error.message;
        borrowMessage.style.color = "red";

        console.error("Borrowing request error:", error);
    }
});
