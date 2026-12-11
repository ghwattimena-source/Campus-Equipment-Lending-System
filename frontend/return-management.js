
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

const returnTable = document.getElementById("returnTable");
const returnMessage = document.getElementById("returnMessage");

// Mengambil data peminjaman
async function loadReturnData() {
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
            throw new Error("Failed to load return data.");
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

        displayReturnData(borrowingList, userList, equipmentList);

    } catch (error) {
        returnMessage.textContent = error.message;
        returnMessage.style.color = "red";

        console.error("Return management error:", error);
    }
}

// Menampilkan data pengembalian
function displayReturnData(borrowingList, userList, equipmentList) {
    returnTable.innerHTML = "";

    const returnList = borrowingList.filter(
        item => item.status === "Approved" || item.status === "Returned"
    );

    if (returnList.length === 0) {
        returnTable.innerHTML = `
            <tr>
                <td colspan="7">No return data found.</td>
            </tr>
        `;
        return;
    }

    returnList.forEach((item, index) => {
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

        if (item.status === "Approved") {
            const returnButton = document.createElement("button");

            returnButton.textContent = "Verify Return";
            returnButton.className = "primary-button";

            returnButton.addEventListener("click", function () {
                verifyReturn(item.id);
            });

            actionCell.appendChild(returnButton);
        } else {
            actionCell.textContent = "-";
        }

        row.appendChild(actionCell);
        returnTable.appendChild(row);
    });
}

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});

// Jalankan halaman
if (user && user.role === "admin") {
    loadReturnData();
}

// Verify equipment return
async function verifyReturn(borrowingId) {
    const confirmation = confirm(
        "Are you sure you want to verify this equipment return?"
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/borrowings/${borrowingId}/return`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    admin_id: user.id
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.message || "Failed to verify equipment return."
            );
        }

        returnMessage.textContent =
            "Equipment return verified successfully!";

        returnMessage.style.color = "green";

        // Refresh data setelah pengembalian diverifikasi
        await loadReturnData();

    } catch (error) {
        returnMessage.textContent = error.message;
        returnMessage.style.color = "red";

        console.error("Verify return error:", error);
    }
}
