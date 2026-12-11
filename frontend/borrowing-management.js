
const userData = localStorage.getItem("user");

if (!userData) {
    window.location.href = "index.html";
}

const user = JSON.parse(userData);

// Halaman hanya untuk Admin
if (user && user.role !== "admin") {
    alert("This page is only available for Admin.");
    window.location.href = "dashboard.html";
}

const borrowingTable = document.getElementById("borrowingTable");
const managementMessage = document.getElementById("managementMessage");

// Mengambil seluruh data yang diperlukan
async function loadBorrowingRequests() {
    try {
        const [borrowingResponse, userResponse, equipmentResponse] =
            await Promise.all([
                fetch("http://127.0.0.1:5000/api/borrowings"),
                fetch("http://127.0.0.1:5000/api/users"),
                fetch("http://127.0.0.1:5000/api/equipment")
            ]);

        if (
            !borrowingResponse.ok ||
            !userResponse.ok ||
            !equipmentResponse.ok
        ) {
            throw new Error("Failed to load borrowing management data.");
        }

        const borrowingResult = await borrowingResponse.json();
        const userResult = await userResponse.json();
        const equipmentResult = await equipmentResponse.json();

        const borrowingList = Array.isArray(borrowingResult)
            ? borrowingResult
            : borrowingResult.borrowings || borrowingResult.data || [];

        const userList = Array.isArray(userResult)
            ? userResult
            : userResult.users || userResult.data || [];

        const equipmentList = Array.isArray(equipmentResult)
            ? equipmentResult
            : equipmentResult.equipment || equipmentResult.data || [];

        displayBorrowings(borrowingList, userList, equipmentList);

    } catch (error) {
        managementMessage.textContent = error.message;
        managementMessage.style.color = "red";

        console.error("Borrowing management error:", error);
    }
}

// Menampilkan data peminjaman
function displayBorrowings(borrowingList, userList, equipmentList) {
    borrowingTable.innerHTML = "";

    if (borrowingList.length === 0) {
        borrowingTable.innerHTML = `
            <tr>
                <td colspan="7">No borrowing requests found.</td>
            </tr>
        `;
        return;
    }

    borrowingList.forEach((item, index) => {
        const student = userList.find(
            person => Number(person.id) === Number(item.user_id)
        );

        const equipment = equipmentList.find(
            barang => Number(barang.id) === Number(item.equipment_id)
        );

        const row = document.createElement("tr");

        const values = [
            index + 1,
            student ? student.name : "Unknown User",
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

        const actionCell = document.createElement("td");

        if (item.status === "Pending") {
            const approveButton = document.createElement("button");
            approveButton.textContent = "Approve";
            approveButton.className = "primary-button";

            approveButton.addEventListener("click", function () {
                updateBorrowingStatus(item.id, "Approved");
            });

            const rejectButton = document.createElement("button");
            rejectButton.textContent = "Reject";
            rejectButton.className = "delete-button";

            rejectButton.addEventListener("click", function () {
                updateBorrowingStatus(item.id, "Rejected");
            });

            actionCell.appendChild(approveButton);
            actionCell.appendChild(rejectButton);
        } else {
            actionCell.textContent = "-";
        }

        row.appendChild(actionCell);
        borrowingTable.appendChild(row);
    });
}

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});

// Jalankan halaman
if (user && user.role === "admin") {
    loadBorrowingRequests();
}

// Update borrowing request status
async function updateBorrowingStatus(borrowingId, newStatus) {
    const confirmation = confirm(
        `Are you sure you want to ${newStatus.toLowerCase()} this borrowing request?`
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/borrowings/${borrowingId}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    admin_id: user.id,
                    status: newStatus
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Failed to update borrowing status."
            );
        }

        managementMessage.textContent =
            `Borrowing request successfully ${newStatus.toLowerCase()}!`;

        managementMessage.style.color = "green";

        // Refresh tabel setelah status berubah
        await loadBorrowingRequests();

    } catch (error) {
        managementMessage.textContent = error.message;
        managementMessage.style.color = "red";

        console.error("Update borrowing status error:", error);
    }
}
