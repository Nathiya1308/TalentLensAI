import re

SKILLS = [
    "Python",
    "Java",
    "C",
    "C++",
    "HTML",
    "CSS",
    "JavaScript",
    "React",
    "Node.js",
    "Flask",
    "Django",
    "SQL",
    "MySQL",
    "MongoDB",
    "Machine Learning",
    "Artificial Intelligence",
    "Data Analysis",
    "Excel",
    "Git",
    "GitHub"
]


def detect_skills(resume_text):

    detected_skills = []

    text = resume_text.lower()

    for skill in SKILLS:

        pattern = r"(?<![a-z0-9])" + re.escape(skill.lower()) + r"(?![a-z0-9])"

        if re.search(pattern, text):
            detected_skills.append(skill)

    return detected_skills