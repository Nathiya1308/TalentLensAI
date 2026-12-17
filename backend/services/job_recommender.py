def recommend_jobs(detected_skills):

    jobs = {
        "Python Developer": [
            "Python", "Flask", "Django", "SQL"
        ],

        "Frontend Developer": [
            "HTML", "CSS", "JavaScript", "React"
        ],

        "Full Stack Developer": [
            "HTML", "CSS", "JavaScript",
            "React", "Node.js", "SQL"
        ],

        "Java Developer": [
            "Java", "SQL", "Git"
        ],

        "Data Analyst": [
            "Python", "SQL", "Excel", "Data Analysis"
        ],

        "AI/ML Engineer": [
            "Python", "Machine Learning",
            "Artificial Intelligence", "Data Analysis"
        ]
    }

    recommendations = []

    for job, required_skills in jobs.items():

        matched = [
            skill for skill in required_skills
            if skill in detected_skills
        ]

        missing = [
            skill for skill in required_skills
            if skill not in detected_skills
        ]

        percentage = round(
            len(matched) / len(required_skills) * 100
        )

        recommendations.append({
            "job_role": job,
            "match_percentage": percentage,
            "matched_skills": matched,
            "missing_skills": missing
        })

    recommendations.sort(
        key=lambda x: x["match_percentage"],
        reverse=True
    )

    return recommendations