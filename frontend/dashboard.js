
const userData = localStorage.getItem("user");

// Check login session
if (!userData) {
    window.location.href = "index.html";
} else {
    const user = JSON.parse(userData);
    // Hide student navigation for Admin
    const historyLink = document.getElementById("historyLink");

    if (user.role === "admin") {
        historyLink.style.display = "none";
    }

    document.getElementById("welcomeMessage").textContent =
        "Welcome, " + user.name;

    document.getElementById("userRole").textContent =
        "Role: " + user.role;

    // Show user card only for admin
    if (user.role !== "admin") {
        document.getElementById("userCard").style.display = "none";
    }
    const borrowLink = document.getElementById("borrowLink");

    if (user.role !== "mahasiswa") {
        borrowLink.style.display = "none";
    }
    const borrowingManagementLink = document.getElementById(
        "borrowingManagementLink"
    );

    if (user.role !== "admin") {
        borrowingManagementLink.style.display = "none";
    }
    const returnManagementLink = document.getElementById(
        "returnManagementLink"
    );

    if (user.role !== "admin") {
        returnManagementLink.style.display = "none";
    }
    const userManagementLink = document.getElementById(
        "userManagementLink"
    );

    if (user.role !== "admin") {
        userManagementLink.style.display = "none";
    }

    loadDashboardData(user);
}

// Get data from Flask API
async function loadDashboardData(user) {
    const dashboardMessage =
        document.getElementById("dashboardMessage");

    try {
        const requests = [
            fetch("http://127.0.0.1:5000/api/equipment"),
            fetch("http://127.0.0.1:5000/api/borrowings")
        ];

        if (user.role === "admin") {
            requests.push(
                fetch("http://127.0.0.1:5000/api/users")
            );
        }

        const responses = await Promise.all(requests);

        if (responses.some(response => !response.ok)) {
            throw new Error("Failed to retrieve dashboard data");
        }

        const results = await Promise.all(
            responses.map(response => response.json())
        );

        const equipmentData = results[0];
        const borrowingData = results[1];

        // Support array or object API responses
        const equipment = Array.isArray(equipmentData)
            ? equipmentData
            : equipmentData.equipment;

        const borrowings = Array.isArray(borrowingData)
            ? borrowingData
            : borrowingData.borrowings;

        if (!Array.isArray(equipment) || !Array.isArray(borrowings)) {
            throw new Error("Invalid API response format");
        }

        const totalEquipment = equipment.reduce(
            (total, item) => total + Number(item.quantity || 0), 0
        );

        const availableEquipment = equipment.reduce(
            (total, item) => total + Number(item.available || 0), 0
        );

        document.getElementById("totalEquipment").textContent =
            totalEquipment;

        document.getElementById("availableEquipment").textContent =
            availableEquipment;

        document.getElementById("totalBorrowings").textContent =
            borrowings.length;

        // Admin user summary
        if (user.role === "admin") {
            const userData = results[2];

            const users = Array.isArray(userData)
                ? userData
                : userData.users;

            if (!Array.isArray(users)) {
                throw new Error("Invalid user API response format");
            }

            document.getElementById("totalUsers").textContent =
                users.length;
        }

    } catch (error) {
        dashboardMessage.textContent =
            "Failed to load dashboard data.";

        dashboardMessage.style.color = "red";

        console.error("Dashboard error:", error);
    }
}

// Logout
document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});
