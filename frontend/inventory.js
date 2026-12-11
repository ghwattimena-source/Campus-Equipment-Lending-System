
const userData = localStorage.getItem("user");

// Check login session
if (!userData) {
    window.location.href = "index.html";
}

const equipmentTable = document.getElementById("equipmentTable");
const searchInput = document.getElementById("searchInput");
const inventoryMessage = document.getElementById("inventoryMessage");

let equipmentList = [];

// Load equipment data
async function loadEquipment() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/equipment"
        );

        if (!response.ok) {
            throw new Error("Failed to load equipment");
        }

        const result = await response.json();

        equipmentList = Array.isArray(result)
            ? result
            : result.equipment;

        if (!Array.isArray(equipmentList)) {
            throw new Error("Invalid equipment data");
        }

        displayEquipment(equipmentList);

    } catch (error) {
        equipmentTable.innerHTML = `
            <tr>
                <td colspan="6">Failed to load equipment data.</td>
            </tr>
        `;

        console.error("Inventory error:", error);
    }
}

// Display equipment in table

function displayEquipment(items) {
    equipmentTable.replaceChildren();

    if (items.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 7;
        cell.textContent = "No equipment found.";

        row.appendChild(cell);
        equipmentTable.appendChild(row);
        return;
    }

    items.forEach((item, index) => {
        const row = document.createElement("tr");

        const values = [
            index + 1,
            item.name,
            item.category,
            item.quantity,
            item.available,
            item.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");


        if (user.role === "admin") {

            // Edit Button
            const editButton = document.createElement("button");

            editButton.textContent = "Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", function () {
                openEditForm(item);
            });

            actionCell.appendChild(editButton);

            // Delete Button
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", function () {
                deleteEquipment(item.id, item.name);
            });

            actionCell.appendChild(deleteButton);
        } else {
            actionCell.textContent = "-";
        }

        row.appendChild(actionCell);
        equipmentTable.appendChild(row);
    });
}

// Search equipment
searchInput.addEventListener("input", function () {
    const keyword = this.value.toLowerCase();

    const filteredEquipment = equipmentList.filter(item =>
        item.name.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword)
    );

    displayEquipment(filteredEquipment);
});

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});

// Initial load
loadEquipment();

// =====================================
// ADD EQUIPMENT
// =====================================

const user = JSON.parse(userData);

const addEquipmentButton =
    document.getElementById("addEquipmentButton");

const equipmentFormContainer =
    document.getElementById("equipmentFormContainer");

const equipmentForm =
    document.getElementById("equipmentForm");

const cancelFormButton =
    document.getElementById("cancelFormButton");

const formMessage =
    document.getElementById("formMessage");

// Only admin can add equipment
if (user.role !== "admin") {
    addEquipmentButton.style.display = "none";
}

// Show form
addEquipmentButton.addEventListener("click", function () {
    equipmentFormContainer.style.display = "block";
    formMessage.textContent = "";
});

// Hide form
cancelFormButton.addEventListener("click", function () {
    equipmentFormContainer.style.display = "none";
    equipmentForm.reset();
});

// Submit equipment data
equipmentForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const equipmentData = {
        admin_id: user.id,
        name: document.getElementById("equipmentName").value,
        category: document.getElementById("equipmentCategory").value,
        quantity: Number(document.getElementById("equipmentQuantity").value)
    };

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/equipment",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(equipmentData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to add equipment");
        }

        formMessage.textContent = "Equipment added successfully!";
        formMessage.style.color = "green";

        equipmentForm.reset();

        await loadEquipment();

        equipmentFormContainer.style.display = "none";
        equipmentForm.reset();

    } catch (error) {
        formMessage.textContent = error.message;
        formMessage.style.color = "red";

        console.error("Add equipment error:", error);
    }
});

// =====================================
// EDIT EQUIPMENT
// =====================================

const editFormContainer =
    document.getElementById("editFormContainer");

const editEquipmentForm =
    document.getElementById("editEquipmentForm");

const cancelEditButton =
    document.getElementById("cancelEditButton");

const editFormMessage =
    document.getElementById("editFormMessage");

// Open edit form
function openEditForm(item) {
    editFormContainer.style.display = "block";

    document.getElementById("editEquipmentId").value = item.id;
    document.getElementById("editEquipmentName").value = item.name;
    document.getElementById("editEquipmentCategory").value = item.category;
    document.getElementById("editEquipmentQuantity").value = item.quantity;

    editFormMessage.textContent = "";
}

// Cancel edit
cancelEditButton.addEventListener("click", function () {
    editFormContainer.style.display = "none";
    editEquipmentForm.reset();
});

// Submit update
editEquipmentForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const equipmentId =
        document.getElementById("editEquipmentId").value;

    const updatedData = {
        admin_id: user.id,
        name: document.getElementById("editEquipmentName").value,
        category: document.getElementById("editEquipmentCategory").value,
        quantity: Number(
            document.getElementById("editEquipmentQuantity").value
        )
    };

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/equipment/${equipmentId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to update equipment");
        }

        editFormMessage.textContent = "Equipment updated successfully!";
        editFormMessage.style.color = "green";

        await loadEquipment();

        editEquipmentForm.reset();
        editFormContainer.style.display = "none";

    } catch (error) {
        editFormMessage.textContent = error.message;
        editFormMessage.style.color = "red";

        console.error("Update equipment error:", error);
    }
});

// =====================================
// DELETE EQUIPMENT
// =====================================

async function deleteEquipment(equipmentId, equipmentName) {

    const confirmation = confirm(
        `Are you sure you want to delete ${equipmentName}?`
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/equipment/${equipmentId}`,
            {
                method: "DELETE",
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
            throw new Error(result.message || "Failed to delete equipment");
        }

        alert("Equipment deleted successfully!");

        await loadEquipment();

    } catch (error) {
        alert(error.message);

        console.error("Delete equipment error:", error);
    }
}