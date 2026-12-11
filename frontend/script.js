
// =====================================
// LOGIN FORM
// =====================================

const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Get input values
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    try {
        // Send login request to Flask API
        const response = await fetch("http://127.0.0.1:5000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const result = await response.json();

        if (response.ok) {
            // Save user data
            localStorage.setItem("user", JSON.stringify(result.user));

            // Redirect to dashboard
            window.location.href = "dashboard.html";
        } else {
            message.textContent = result.message;
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Cannot connect to server.";
        message.style.color = "red";

        console.error("Login error:", error);
    }
});
