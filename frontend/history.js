
const userData = localStorage.getItem("user");

if (!userData) {
    window.location.href = "index.html";
}

const user = JSON.parse(userData);

if (user && user.role !== "mahasiswa") {
    alert("This page is only available for students.");
    window.location.href = "dashboard.html";
}

const historyTable = document.getElementById("historyTable");
const historyMessage = document.getElementById("historyMessage");

// Mengambil data peminjaman
async function loadBorrowingHistory() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/borrowings"
        );

        if (!response.ok) {
            throw new Error("Failed to load borrowing history.");
        }

        const result = await response.json();

        const borrowingList = Array.isArray(result)
            ? result
            : result.borrowings || result.data || [];

        // Mengambil peminjaman milik mahasiswa yang sedang login
        const myBorrowings = borrowingList.filter(
            item => Number(item.user_id) === Number(user.id)
        );

        historyTable.innerHTML = "";

        if (myBorrowings.length === 0) {
            historyTable.innerHTML = `
                <tr>
                    <td colspan="5">No borrowing history found.</td>
                </tr>
            `;
            return;
        }

        // Mengambil daftar barang untuk mendapatkan nama barang
        const equipmentResponse = await fetch(
            "http://127.0.0.1:5000/api/equipment"
        );

        if (!equipmentResponse.ok) {
            throw new Error("Failed to load equipment data.");
        }

        const equipmentResult = await equipmentResponse.json();

        const equipmentList = Array.isArray(equipmentResult)
            ? equipmentResult
            : equipmentResult.equipment || equipmentResult.data || [];

        myBorrowings.forEach((item, index) => {
            const equipment = equipmentList.find(
                equipment => Number(equipment.id) === Number(item.equipment_id)
            );

            const row = document.createElement("tr");

            const values = [
                index + 1,
                equipment ? equipment.name : "Unknown Equipment",
                item.borrow_date,
                item.return_date,
                item.status
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            historyTable.appendChild(row);
        });

    } catch (error) {
        historyMessage.textContent = error.message;
        historyMessage.style.color = "red";

        console.error("Borrowing history error:", error);
    }
}

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});

// Jalankan halaman
if (user && user.role === "mahasiswa") {
    loadBorrowingHistory();
}
