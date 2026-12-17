// Resume Analysis
async function uploadResume() {

    const fileInput = document.getElementById("resume");
    const message = document.getElementById("message");
    const button = document.getElementById("analyzeBtn");
    const result = document.getElementById("result");

    const file = fileInput.files[0];

    result.hidden = true;

    if (!file) {
        message.textContent = "Please select your resume!";
        message.style.color = "red";
        return;
    }

    if (file.type !== "application/pdf") {
        message.textContent = "Please upload a PDF file!";
        message.style.color = "red";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        message.textContent = "File must be below 5 MB!";
        message.style.color = "red";
        return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
        button.disabled = true;
        button.textContent = "Analyzing...";
        message.textContent = "Please wait...";
        message.style.color = "blue";

        const response = await fetch(
            "https://talentlensai-ox76.onrender.com/analyze ",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed");
        }

        // File information
        document.getElementById("fileName").textContent =
            "File Name: " + data.filename;

        document.getElementById("charCount").textContent =
            "Characters: " + data.character_count;

        document.getElementById("resumeText").textContent =
            data.extracted_text || "";

        // Dashboard
        const dashboard = data.dashboard;

        document.getElementById("totalSkills").textContent =
            dashboard.total_skills;

        document.getElementById("bestRole").textContent =
            dashboard.best_match_role;

        document.getElementById("bestScore").textContent =
            dashboard.best_match_percentage + "%";

        // Skills to improve
        const improveDiv = document.getElementById("improveSkills");
        improveDiv.replaceChildren();

        if (dashboard.skills_to_improve.length === 0) {
            improveDiv.textContent = "No missing skills!";
        } else {
            dashboard.skills_to_improve.forEach(function(skill) {
                const tag = document.createElement("span");
                tag.className = "skill-tag";
                tag.textContent = skill;
                improveDiv.appendChild(tag);
            });
        }

        // Detected skills
        const skillsDiv = document.getElementById("skills");
        skillsDiv.replaceChildren();

        if (data.detected_skills.length === 0) {
            skillsDiv.textContent = "No skills detected.";
        } else {
            data.detected_skills.forEach(function(skill) {
                const tag = document.createElement("span");
                tag.className = "skill-tag";
                tag.textContent = skill;
                skillsDiv.appendChild(tag);
            });
        }

        // Job recommendations
        const jobsDiv = document.getElementById("jobs");
        jobsDiv.replaceChildren();

        data.job_recommendations.forEach(function(job) {

            const card = document.createElement("div");
            card.className = "job-card";

            const title = document.createElement("h3");
            title.textContent = job.job_role;

            const match = document.createElement("p");
            match.textContent =
                "Skill Match: " + job.match_percentage + "%";

            const progressContainer = document.createElement("div");
            progressContainer.className = "progress-container";

            const progressBar = document.createElement("div");
            progressBar.className = "progress-bar";
            progressBar.style.width = job.match_percentage + "%";

            progressContainer.appendChild(progressBar);

            const matched = document.createElement("p");
            matched.textContent =
                "Matched Skills: " +
                (job.matched_skills.join(", ") || "None");

            const missing = document.createElement("p");
            missing.textContent =
                "Skills to Learn: " +
                (job.missing_skills.join(", ") || "None");

            card.appendChild(title);
            card.appendChild(match);
            card.appendChild(progressContainer);
            card.appendChild(matched);
            card.appendChild(missing);

            jobsDiv.appendChild(card);
        });

        // Resume improvement suggestions
        const suggestionsDiv =
            document.getElementById("suggestions");

        suggestionsDiv.replaceChildren();

        const suggestions = [];

        if (data.detected_skills.length < 5) {
            suggestions.push(
                "Add more relevant technical skills to your resume."
            );
        }

        if (!/project/i.test(data.extracted_text)) {
            suggestions.push(
                "Add a Projects section with your academic or personal projects."
            );
        }

        if (!/certification|certificate/i.test(data.extracted_text)) {
            suggestions.push(
                "Include relevant technical certifications if you have them."
            );
        }

        if (!/linkedin/i.test(data.extracted_text)) {
            suggestions.push(
                "Add your LinkedIn profile link."
            );
        }

        if (!/github/i.test(data.extracted_text)) {
            suggestions.push(
                "Add your GitHub profile link if you have one."
            );
        }

        if (data.extracted_text.length < 1000) {
            suggestions.push(
                "Add more relevant details about your education, skills and experience."
            );
        }

        if (suggestions.length === 0) {
            suggestions.push(
                "Your resume includes several useful sections. Keep your skills and project details updated."
            );
        }

        suggestions.forEach(function(item) {
            const li = document.createElement("li");
            li.textContent = item;
            suggestionsDiv.appendChild(li);
        });

        // Save analysis history
        saveAnalysisHistory({
            date: new Date().toLocaleString(),
            totalSkills: dashboard.total_skills,
            bestRole: dashboard.best_match_role,
            score: dashboard.best_match_percentage
        });

        // Show results
        result.hidden = false;

        message.textContent = "Resume analyzed successfully!";
        message.style.color = "green";

    } catch (error) {

        message.textContent = error.message;
        message.style.color = "red";

    } finally {

        button.disabled = false;
        button.textContent = "Analyze Resume";
    }
}


// Save Analysis History
function saveAnalysisHistory(record) {

    let history = [];

    try {
        history = JSON.parse(
            localStorage.getItem("talentLensHistory")
        ) || [];
    } catch (error) {
        history = [];
    }

    history.unshift(record);

    // Keep only the latest 10 records
    history = history.slice(0, 10);

    localStorage.setItem(
        "talentLensHistory",
        JSON.stringify(history)
    );

    displayHistory();
}


// Display Analysis History
function displayHistory() {

    const historyList =
        document.getElementById("historyList");

    if (!historyList) return;

    historyList.replaceChildren();

    let history = [];

    try {
        history = JSON.parse(
            localStorage.getItem("talentLensHistory")
        ) || [];
    } catch (error) {
        history = [];
    }

    if (history.length === 0) {
        historyList.textContent = "No analysis history yet.";
        return;
    }

    history.forEach(function(record) {

        const card = document.createElement("div");
        card.className = "job-card";

        const date = document.createElement("p");
        date.textContent = "Date: " + record.date;

        const skills = document.createElement("p");
        skills.textContent =
            "Total Skills: " + record.totalSkills;

        const role = document.createElement("p");
        role.textContent =
            "Best Matching Role: " + record.bestRole;

        const score = document.createElement("p");
        score.textContent =
            "Match Score: " + record.score + "%";

        card.appendChild(date);
        card.appendChild(skills);
        card.appendChild(role);
        card.appendChild(score);

        historyList.appendChild(card);
    });
}


// Download Analysis Report
function downloadReport() {

    const report = document.getElementById("result");

    if (!report || report.hidden) {
        alert("Please analyze your resume first!");
        return;
    }

    const reportText = report.innerText;

    const blob = new Blob([reportText], {
        type: "text/plain"
    });

    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "TalentLens_AI_Analysis_Report.txt";

    link.click();

    URL.revokeObjectURL(link.href);
}


// Load History When Website Opens
document.addEventListener("DOMContentLoaded", function() {
    displayHistory();
});