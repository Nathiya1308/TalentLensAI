from flask import Flask, request, jsonify
from flask_cors import CORS
from pypdf import PdfReader
from io import BytesIO

import os
import secrets
from itsdangerous import URLSafeTimedSerializer

from services.skill_analyser import detect_skills
from services.job_recommender import recommend_jobs


# Create Flask application
app = Flask(__name__)
CORS(app)

app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024


# Secret key
secret_key = os.environ.get("TALENTLENS_SECRET")

if not secret_key:
    raise RuntimeError("TALENTLENS_SECRET is not configured.")

serializer = URLSafeTimedSerializer(secret_key)


# Home route
@app.route("/")
def home():
    return "TalentLens AI Backend is Running!"


# Admin Login
@app.route("/admin-login", methods=["POST"])
def admin_login():

    data = request.get_json(silent=True) or {}

    username = data.get("username", "")
    password = data.get("password", "")

    correct_username = os.environ.get("ADMIN_USERNAME", "")
    correct_password = os.environ.get("ADMIN_PASSWORD", "")

    if not correct_username or not correct_password:
        return jsonify({"error": "Admin credentials are not configured"}), 500

    if not isinstance(username, str) or not isinstance(password, str):
        return jsonify({"error": "Invalid credentials"}), 401

    if (
        secrets.compare_digest(username, correct_username)
        and secrets.compare_digest(password, correct_password)
    ):
        token = serializer.dumps({"role": "admin"})

        return jsonify({
            "message": "Login successful",
            "token": token
        })

    return jsonify({"error": "Invalid username or password"}), 401


# Verify Admin Token
def verify_admin_token(token):
    try:
        data = serializer.loads(token, max_age=3600)
        return data.get("role") == "admin"

    except Exception:
        return False


# Admin Verification Route
@app.route("/verify-admin", methods=["GET"])
def verify_admin():

    token = request.headers.get("Authorization", "")

    if not token.startswith("Bearer "):
        return jsonify({"error": "Login required"}), 401

    token = token.split(" ", 1)[1]

    if verify_admin_token(token):
        return jsonify({"message": "Admin verified"})

    return jsonify({"error": "Invalid or expired login"}), 401


# Resume Analysis
@app.route("/analyze", methods=["POST"])
def analyze_resume():

    if "resume" not in request.files:
        return jsonify({"error": "No resume uploaded"}), 400

    file = request.files["resume"]

    if file.filename == "":
        return jsonify({"error": "Please select a PDF"}), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({"error": "Only PDF files are allowed"}), 400

    try:
        pdf_data = file.read()
        reader = PdfReader(BytesIO(pdf_data))

        extracted_text = ""

        for page in reader.pages:
            extracted_text += (page.extract_text() or "") + "\n"

        if not extracted_text.strip():
            return jsonify({
                "error": "No readable text found in this PDF."
            }), 422

        detected_skills = detect_skills(extracted_text)

        job_recommendations = recommend_jobs(detected_skills)

        best_match = (
            job_recommendations[0]
            if job_recommendations else None
        )

        dashboard = {
            "total_skills": len(detected_skills),
            "best_match_role": (
                best_match["job_role"] if best_match else "Not available"
            ),
            "best_match_percentage": (
                best_match["match_percentage"] if best_match else 0
            ),
            "skills_to_improve": (
                best_match["missing_skills"] if best_match else []
            )
        }

        return jsonify({
            "filename": file.filename,
            "character_count": len(extracted_text),
            "extracted_text": extracted_text,
            "detected_skills": detected_skills,
            "job_recommendations": job_recommendations,
            "dashboard": dashboard
        })

    except Exception as error:
        print("Analysis error:", error)

        return jsonify({
            "error": "Unable to analyze this PDF."
        }), 400


# File Size Error
@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "error": "File size must be below 5 MB."
    }), 413


# Run Application
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=False)