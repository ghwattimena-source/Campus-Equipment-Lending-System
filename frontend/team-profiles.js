const userData = localStorage.getItem("user");

if (!userData) {
    window.location.href = "index.html";
}

const user = JSON.parse(userData);

// Admin-only access guard
if (user && user.role !== "admin") {
    alert("This page is only available for Admin.");
    window.location.href = "dashboard.html";
}

const teamMembers = [
    {
        number: "01",
        name: "Riffqi Dava Sundara",
        nim: "103012580028",
        initials: "RD",
        role: "Group Member"
    },
    {
        number: "02",
        name: "Maharani Tyasworo",
        nim: "103012580043",
        initials: "MT",
        role: "Group Member"
    },
    {
        number: "03",
        name: "Godwin Halley Wattimena",
        nim: "103012580020",
        initials: "GH",
        role: "Group Member"
    },
    {
        number: "04",
        name: "Rafie Novianto Sudrajat",
        nim: "103012500133",
        initials: "RN",
        role: "Group Member"
    }
];

function renderTeamProfiles() {
    const grid = document.getElementById("teamProfileGrid");
    grid.replaceChildren();

    teamMembers.forEach(member => {
        const card = document.createElement("article");
        card.className = "profile-card";

        const topRow = document.createElement("div");
        topRow.className = "profile-card-top";

        const avatar = document.createElement("div");
        avatar.className = "profile-avatar";
        avatar.textContent = member.initials;

        const badge = document.createElement("span");
        badge.className = "profile-badge";
        badge.textContent = `Member #${member.number}`;

        topRow.appendChild(avatar);
        topRow.appendChild(badge);

        const nameEl = document.createElement("h3");
        nameEl.textContent = member.name;

        const nimEl = document.createElement("p");
        nimEl.className = "profile-nim";
        nimEl.textContent = `Student ID (NIM): ${member.nim}`;

        const metaEl = document.createElement("p");
        metaEl.className = "profile-meta";
        metaEl.textContent = `${member.role} • School of Computing, Telkom University`;

        card.appendChild(topRow);
        card.appendChild(nameEl);
        card.appendChild(nimEl);
        card.appendChild(metaEl);

        grid.appendChild(card);
    });
}

if (user && user.role === "admin") {
    renderTeamProfiles();
}

document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("user");
    window.location.href = "index.html";
});
