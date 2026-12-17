const loginForm = document.getElementById("adminLoginForm");

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("loginMessage");

    message.textContent = "Checking login...";
    message.style.color = "blue";

    try {
        const response = await fetch(
            "https://talentlensal-ox76.onrender.com/admin-login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Login failed");
        }

        // Save login token
        sessionStorage.setItem(
            "talentLensAdminToken",
            data.token
        );

        message.textContent = "Login successful!";
        message.style.color = "green";

        window.location.href = "admin.html";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
});