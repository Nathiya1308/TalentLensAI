const API_URL = "https://talentlensal-ox76.onrender.com/admin-login";

// Check Admin Login
async function checkAdminLogin() {

    const token = sessionStorage.getItem("talentLensAdminToken");

    if (!token) {
        window.location.href = "admin-login.html";
        return false;
    }

    try {
        const response = await fetch(API_URL + "/verify-admin", {
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (!response.ok) {
            sessionStorage.removeItem("talentLensAdminToken");
            window.location.href = "admin-login.html";
            return false;
        }

        return true;

    } catch (error) {
        alert("Unable to connect to backend.");
        return false;
    }
}


// Load Admin Dashboard
function loadAdminDashboard() {

    let history = [];

    try {
        history = JSON.parse(
            localStorage.getItem("talentLensHistory")
        ) || [];
    } catch (error) {
        history = [];
    }

    document.getElementById("totalAnalyses").textContent =
        history.length;

    let totalSkills = 0;
    const roleCounts = {};

    history.forEach(function(record) {

        totalSkills += Number(record.totalSkills) || 0;

        if (record.bestRole) {
            roleCounts[record.bestRole] =
                (roleCounts[record.bestRole] || 0) + 1;
        }
    });

    document.getElementById("totalDetectedSkills").textContent =
        totalSkills;

    let popularRole = "-";
    let highestCount = 0;

    Object.keys(roleCounts).forEach(function(role) {

        if (roleCounts[role] > highestCount) {
            highestCount = roleCounts[role];
            popularRole = role;
        }
    });

    document.getElementById("popularRole").textContent =
        popularRole;

    const adminHistory =
        document.getElementById("adminHistory");

    adminHistory.replaceChildren();

    if (history.length === 0) {
        adminHistory.textContent = "No records available.";
        return;
    }

    history.forEach(function(record) {

        const card = document.createElement("div");
        card.className = "job-card";

        const date = document.createElement("p");
        date.textContent = "Date: " + record.date;

        const role = document.createElement("p");
        role.textContent = "Recommended Role: " + record.bestRole;

        const skills = document.createElement("p");
        skills.textContent = "Total Skills: " + record.totalSkills;

        const score = document.createElement("p");
        score.textContent = "Match Score: " + record.score + "%";

        card.appendChild(date);
        card.appendChild(role);
        card.appendChild(skills);
        card.appendChild(score);

        adminHistory.appendChild(card);
    });
}


// Clear Analysis History
function clearHistory() {

    const confirmClear = confirm(
        "Are you sure you want to clear all analysis history?"
    );

    if (confirmClear) {
        localStorage.removeItem("talentLensHistory");

        loadAdminDashboard();

        alert("Analysis history cleared!");
    }
}


// Logout Admin
function logoutAdmin() {

    sessionStorage.removeItem("talentLensAdminToken");

    window.location.href = "admin-login.html";
}


// Start Dashboard
document.addEventListener("DOMContentLoaded", async function() {

    const isAdmin = await checkAdminLogin();

    if (isAdmin) {
        loadAdminDashboard();
    }

});