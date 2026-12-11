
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

const userTable = document.getElementById("userTable");
const userMessage = document.getElementById("userMessage");

// Mengambil data pengguna dari backend
async function loadUsers() {
    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/users"
        );

        if (!response.ok) {
            throw new Error("Failed to load users.");
        }

        const result = await response.json();

        const userList = Array.isArray(result)
            ? result
            : result.users || result.data || [];

        displayUsers(userList);

    } catch (error) {
        userMessage.textContent = error.message;
        userMessage.style.color = "red";

        console.error("Load users error:", error);
    }
}

// Menampilkan data pengguna
function displayUsers(userList) {
    userTable.innerHTML = "";

    if (userList.length === 0) {
        userTable.innerHTML = `
            <tr>
                <td colspan="5">No users found.</td>
            </tr>
        `;
        return;
    }

    userList.forEach((item, index) => {
        const row = document.createElement("tr");

        const values = [
            index + 1,
            item.name,
            item.email,
            item.role
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", function () {
            openEditUserForm(item);
        });

        actionCell.appendChild(editButton);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function () {
            deleteUser(item.id, item.name);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        userTable.appendChild(row);
    });
}

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});

// Jalankan halaman
if (user && user.role === "admin") {
    loadUsers();
}

// Add User elements
const addUserButton = document.getElementById("addUserButton");
const userFormContainer = document.getElementById("userFormContainer");
const userForm = document.getElementById("userForm");
const cancelUserForm = document.getElementById("cancelUserForm");
const userFormMessage = document.getElementById("userFormMessage");

// Show Add User form
addUserButton.addEventListener("click", function () {
    userFormContainer.style.display = "block";
    userFormMessage.textContent = "";
});

// Cancel Add User form
cancelUserForm.addEventListener("click", function () {
    userForm.reset();
    userFormContainer.style.display = "none";
    userFormMessage.textContent = "";
});

// Submit Add User form
userForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const newUser = {
        admin_id: user.id,
        name: document.getElementById("userName").value.trim(),
        email: document.getElementById("userEmail").value.trim(),
        password: document.getElementById("userPassword").value,
        role: document.getElementById("userRole").value
    };

    try {
        const response = await fetch(
            "http://127.0.0.1:5000/api/users",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newUser)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to add user.");
        }

        userFormMessage.textContent = "User added successfully!";
        userFormMessage.style.color = "green";

        await loadUsers();

        userForm.reset();
        userFormContainer.style.display = "none";

    } catch (error) {
        userFormMessage.textContent = error.message;
        userFormMessage.style.color = "red";

        console.error("Add user error:", error);
    }
});

// Edit User elements
const editUserFormContainer = document.getElementById("editUserFormContainer");
const editUserForm = document.getElementById("editUserForm");
const cancelEditUserForm = document.getElementById("cancelEditUserForm");
const editUserFormMessage = document.getElementById("editUserFormMessage");

// Open Edit User form
function openEditUserForm(item) {
    document.getElementById("editUserId").value = item.id;
    document.getElementById("editUserName").value = item.name;
    document.getElementById("editUserEmail").value = item.email;
    document.getElementById("editUserPassword").value = "";
    document.getElementById("editUserRole").value = item.role;

    editUserFormMessage.textContent = "";
    editUserFormContainer.style.display = "block";

    userFormContainer.style.display = "none";

    editUserFormContainer.scrollIntoView({
        behavior: "smooth"
    });
}

// Cancel Edit User
cancelEditUserForm.addEventListener("click", function () {
    editUserForm.reset();
    editUserFormContainer.style.display = "none";
    editUserFormMessage.textContent = "";
});

// Submit Edit User
editUserForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const userId = document.getElementById("editUserId").value;
    const password = document.getElementById("editUserPassword").value;

    const updatedUser = {
        admin_id: user.id,
        name: document.getElementById("editUserName").value.trim(),
        email: document.getElementById("editUserEmail").value.trim(),
        role: document.getElementById("editUserRole").value
    };

    if (password.trim() !== "") {
        updatedUser.password = password;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/users/${userId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedUser)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to update user.");
        }

        userMessage.textContent = "User updated successfully!";
        userMessage.style.color = "green";

        await loadUsers();

        editUserForm.reset();
        editUserFormContainer.style.display = "none";

    } catch (error) {
        editUserFormMessage.textContent = error.message;
        editUserFormMessage.style.color = "red";

        console.error("Edit user error:", error);
    }
});

// Delete User
async function deleteUser(userId, userName) {
    const confirmation = confirm(
        `Are you sure you want to delete ${userName}?`
    );

    if (!confirmation) {
        return;
    }

    try {
        const response = await fetch(
            `http://127.0.0.1:5000/api/users/${userId}`,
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
            throw new Error(result.message || "Failed to delete user.");
        }

        userMessage.textContent = "User deleted successfully!";
        userMessage.style.color = "green";

        await loadUsers();

    } catch (error) {
        userMessage.textContent = error.message;
        userMessage.style.color = "red";

        console.error("Delete user error:", error);
    }
}
