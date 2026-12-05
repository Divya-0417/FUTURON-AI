import json
import tempfile
import os
from urllib.parse import unquote

from pydantic import BaseModel
from fastapi import (
    FastAPI,
    UploadFile,
    File,
    HTTPException,
    Form,
    Depends
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from backend.ai_routes import router as ai_router

from db_connection import get_db_connection

from student_auth import (
    register_student,
    login_student,
    get_student_id_from_token
)

from skill_extractor import extract_skills_from_pdf
from resume_parser import analyze_resume_sections
from resume_evidence import analyze_resume_evidence
from career_recommender import recommend_careers
from skill_gap import analyze_skill_gap
from career_priority import generate_skill_priorities
from career_pathways import generate_career_pathways
from career_roadmap import generate_career_roadmap


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="FUTURON AI - Career & Placement Assistant",
    description="Personalized AI career guidance and placement preparation API",
    version="1.0.0"
)

# =========================================================
# AI ROUTER
# =========================================================

app.include_router(ai_router)


# =========================================================
# JWT AUTHENTICATION
# =========================================================

security = HTTPBearer(auto_error=False)


def get_current_student_id(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Please log in."
        )

    try:
        student_id = get_student_id_from_token(
            credentials.credentials
        )

        return student_id

    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token. Please log in again."
        )


# =========================================================
# REQUEST MODELS
# =========================================================

class RegistrationRequest(BaseModel):
    full_name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


# =========================================================
# 0. STUDENT REGISTRATION
# =========================================================

@app.post("/register")
def register(request: RegistrationRequest):

    try:
        result = register_student(
            request.full_name,
            request.email,
            request.password
        )

        return result

    except ValueError as e:
        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except RuntimeError as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# =========================================================
# 0.1 STUDENT LOGIN
# =========================================================

@app.post("/login")
def login(request: LoginRequest):

    try:
        result = login_student(
            request.email,
            request.password
        )

        return result

    except ValueError as e:
        raise HTTPException(
            status_code=401,
            detail=str(e)
        )

    except RuntimeError as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# =========================================================
# HOME
# =========================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to FUTURON AI!",
        "status": "Backend is running"
    }


# =========================================================
# HEALTH CHECK
# =========================================================

@app.get("/health")
def health_check():

    return {
        "status": "healthy",
        "application": "FUTURON AI"
    }


# =========================================================
# 1. RESUME ANALYSIS
# =========================================================

@app.post("/analyze-resume")
async def analyze_resume(file: UploadFile = File(...)):

    temp_path = None

    try:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a PDF resume."
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            temp_file.write(file_content)
            temp_path = temp_file.name

        detected_skills = extract_skills_from_pdf(temp_path)
        sections = analyze_resume_sections(temp_path)

        evidence_analysis = analyze_resume_evidence(
            sections,
            detected_skills
        )

        recommendations = recommend_careers(
            detected_skills,
            limit=10
        )

        career_pathways = generate_career_pathways(
            recommendations
        )

        return {
            "filename": file.filename,
            "skills": detected_skills,
            "resume_sections": sections,
            "career_recommendations": recommendations,
            "evidence_analysis": evidence_analysis,
            "career_pathways": career_pathways
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# =========================================================
# 2. GET ALL CAREER ROLES
# =========================================================

@app.get("/career-roles")
def get_all_career_roles():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT role_id, role_name, category, role_description
            FROM job_roles
            ORDER BY category, role_name
        """

        cursor.execute(query)
        roles = cursor.fetchall()

        return {
            "total_roles": len(roles),
            "career_roles": roles
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =========================================================
# 3. GET SELECTED CAREER ROLE PROFILE
# =========================================================

@app.get("/career-roles/{role_name}")
def get_career_role_profile(role_name: str):

    connection = None
    cursor = None

    try:
        role_name = unquote(role_name)

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                jr.role_id,
                jr.role_name,
                jr.category,
                jr.role_description,
                s.skill_name,
                rsp.importance,
                rsp.proficiency_level,
                rsp.weight
            FROM job_roles jr
            JOIN role_skill_profiles rsp
                ON jr.role_id = rsp.role_id
            JOIN skills s
                ON rsp.skill_id = s.skill_id
            WHERE LOWER(jr.role_name) = LOWER(%s)
            ORDER BY
                FIELD(rsp.importance, 'Core', 'Important', 'Optional'),
                s.skill_name
        """

        cursor.execute(query, (role_name,))
        rows = cursor.fetchall()

        if not rows:
            raise HTTPException(
                status_code=404,
                detail="Career role not found."
            )

        role = {
            "role_id": rows[0]["role_id"],
            "role_name": rows[0]["role_name"],
            "category": rows[0]["category"],
            "role_description": rows[0]["role_description"],
            "total_skills": len(rows),
            "skills": []
        }

        for row in rows:
            role["skills"].append({
                "skill_name": row["skill_name"],
                "importance": row["importance"],
                "proficiency_level": row["proficiency_level"],
                "weight": float(row["weight"])
            })

        return role

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()



# =========================================================
# 4. ANALYZE CAREER FIT AND SAVE STUDENT PROFILE
# =========================================================

@app.post("/analyze-career-fit")
async def analyze_career_fit(
    file: UploadFile = File(...),
    target_role: str = Form(...),
    current_student_id: int = Depends(get_current_student_id)
):

    temp_path = None
    connection = None
    cursor = None

    try:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a PDF resume."
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            temp_file.write(file_content)
            temp_path = temp_file.name

        # Extract actual resume skills
        detected_skills = extract_skills_from_pdf(temp_path)

        # Calculate career fit
        career_fit = analyze_skill_gap(
            detected_skills,
            target_role
        )

        if career_fit is None:
            raise HTTPException(
                status_code=404,
                detail="Career role not found."
            )

        # Use the canonical role name returned by the database
        actual_role = career_fit["role"]

        # Save student career profile
        connection = get_db_connection()
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO student_career_profiles (
                student_id,
                target_role,
                resume_filename,
                detected_skills,
                matched_skills,
                missing_skills,
                missing_core_skills,
                skill_profile,
                category,
                match_score,
                total_skills,
                matched_count,
                missing_count
            )
            VALUES (
                %s, %s, %s, %s, %s, %s, %s,
                %s, %s, %s, %s, %s, %s
            )
            ON DUPLICATE KEY UPDATE
                target_role = VALUES(target_role),
                resume_filename = VALUES(resume_filename),
                detected_skills = VALUES(detected_skills),
                matched_skills = VALUES(matched_skills),
                missing_skills = VALUES(missing_skills),
                missing_core_skills = VALUES(missing_core_skills),
                skill_profile = VALUES(skill_profile),
                category = VALUES(category),
                match_score = VALUES(match_score),
                total_skills = VALUES(total_skills),
                matched_count = VALUES(matched_count),
                missing_count = VALUES(missing_count)
        """, (
            current_student_id,
            actual_role,
            file.filename,
            json.dumps(detected_skills),
            json.dumps(career_fit["matched_skills"]),
            json.dumps(career_fit["missing_skills"]),
            json.dumps(career_fit["missing_core_skills"]),
            json.dumps(career_fit["skill_profile"]),
            career_fit["category"],
            career_fit["match_score"],
            career_fit["total_skills"],
            career_fit["matched_count"],
            career_fit["missing_count"]
        ))

        # Update selected career in student account
        cursor.execute("""
            UPDATE students
            SET selected_career = %s
            WHERE student_id = %s
        """, (
            actual_role,
            current_student_id
        ))

        connection.commit()

        return {
            "message": "Career analysis completed and profile saved successfully.",
            "profile_saved": True,
            "student_id": current_student_id,
            "filename": file.filename,
            "target_role": actual_role,
            "detected_skills": detected_skills,
            "career_fit": career_fit
        }

    except HTTPException:
        if connection:
            connection.rollback()
        raise

    except Exception as e:
        if connection:
            connection.rollback()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)



# =========================================================
# 5. WHAT-IF CAREER GROWTH SIMULATOR
# =========================================================

@app.post("/simulate-career-growth")
async def simulate_career_growth(
    file: UploadFile = File(...),
    target_role: str = Form(...),
    planned_skills: str = Form(...)
):

    temp_path = None

    try:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a PDF resume."
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            temp_file.write(file_content)
            temp_path = temp_file.name

        current_skills = extract_skills_from_pdf(temp_path)

        additional_skills = [
            skill.strip()
            for skill in planned_skills.split(",")
            if skill.strip()
        ]

        current_fit = analyze_skill_gap(
            current_skills,
            target_role
        )

        if current_fit is None:
            raise HTTPException(
                status_code=404,
                detail="Career role not found."
            )

        projected_skills = list(set(
            current_skills + additional_skills
        ))

        projected_fit = analyze_skill_gap(
            projected_skills,
            target_role
        )

        improvement = round(
            projected_fit["match_score"]
            - current_fit["match_score"],
            2
        )

        return {
            "target_role": target_role,
            "current_skills": current_skills,
            "planned_skills": additional_skills,
            "current_match_score": current_fit["match_score"],
            "projected_match_score": projected_fit["match_score"],
            "improvement": improvement,
            "newly_matched_skills": [
                skill
                for skill in projected_fit["matched_skills"]
                if skill not in current_fit["matched_skills"]
            ],
            "remaining_missing_skills": projected_fit["missing_skills"],
            "simulation_note": (
                "This is a hypothetical skill-growth simulation, "
                "not proof that the planned skills have been learned."
            )
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# =========================================================
# 6. PERSONALIZED CAREER SKILL PRIORITIES
# =========================================================

@app.post("/career-skill-priorities")
async def career_skill_priorities(
    file: UploadFile = File(...),
    target_role: str = Form(...)
):

    temp_path = None

    try:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a PDF resume."
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            temp_file.write(file_content)
            temp_path = temp_file.name

        detected_skills = extract_skills_from_pdf(temp_path)

        career_fit = analyze_skill_gap(
            detected_skills,
            target_role
        )

        if career_fit is None:
            raise HTTPException(
                status_code=404,
                detail="Career role not found."
            )

        priorities = generate_skill_priorities(career_fit)

        return {
            "detected_skills": detected_skills,
            "career_priorities": priorities
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# =========================================================
# 7. GENERATE CAREER ROADMAP WITH AUTHENTICATED PROGRESS
# =========================================================

@app.post("/generate-career-roadmap")
async def create_career_roadmap(
    file: UploadFile = File(...),
    target_role: str = Form(...),
    current_student_id: int = Depends(get_current_student_id)
):

    temp_path = None
    connection = None
    cursor = None

    try:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Please upload a PDF resume."
            )

        file_content = await file.read()

        if not file_content:
            raise HTTPException(
                status_code=400,
                detail="The uploaded file is empty."
            )

        with tempfile.NamedTemporaryFile(
            delete=False,
            suffix=".pdf"
        ) as temp_file:

            temp_file.write(file_content)
            temp_path = temp_file.name

        detected_skills = extract_skills_from_pdf(temp_path)

        career_fit = analyze_skill_gap(
            detected_skills,
            target_role
        )

        if not career_fit:
            raise HTTPException(
                status_code=404,
                detail="Career role not found."
            )

        roadmap = generate_career_roadmap(career_fit)

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                s.skill_name,
                usp.status,
                usp.progress_percentage
            FROM user_skill_progress usp
            JOIN job_roles jr
                ON usp.role_id = jr.role_id
            JOIN skills s
                ON usp.skill_id = s.skill_id
            WHERE usp.user_id = %s
              AND LOWER(jr.role_name) = LOWER(%s)
        """, (current_student_id, target_role))

        saved_progress = cursor.fetchall()

        progress_lookup = {
            item["skill_name"]: item
            for item in saved_progress
        }

        for stage in roadmap["roadmap"].values():
            for item in stage:

                saved = progress_lookup.get(item["skill"])

                if saved:
                    item["status"] = saved["status"]
                    item["progress"] = saved["progress_percentage"]

        return {
            "student_id": current_student_id,
            "detected_skills": detected_skills,
            "career_roadmap": roadmap
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()

        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


# =========================================================
# 8. UPDATE SKILL LEARNING PROGRESS
# =========================================================

@app.post("/update-skill-progress")
async def update_skill_progress(
    target_role: str = Form(...),
    skill_name: str = Form(...),
    status: str = Form(...),
    progress_percentage: int = Form(...),
    current_student_id: int = Depends(get_current_student_id)
):

    connection = None
    cursor = None

    try:
        if status not in [
            "Not Started",
            "In Progress",
            "Completed"
        ]:
            raise HTTPException(
                status_code=400,
                detail="Invalid progress status."
            )

        if not 0 <= progress_percentage <= 100:
            raise HTTPException(
                status_code=400,
                detail="Progress must be between 0 and 100."
            )

        if status == "Completed":
            progress_percentage = 100

        elif status == "Not Started":
            progress_percentage = 0

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT jr.role_id, s.skill_id
            FROM role_skill_profiles rsp
            JOIN job_roles jr
                ON rsp.role_id = jr.role_id
            JOIN skills s
                ON rsp.skill_id = s.skill_id
            WHERE LOWER(jr.role_name) = LOWER(%s)
              AND LOWER(s.skill_name) = LOWER(%s)
        """, (target_role, skill_name))

        result = cursor.fetchone()

        if not result:
            raise HTTPException(
                status_code=404,
                detail="Career role or skill not found."
            )

        cursor.execute("""
            INSERT INTO user_skill_progress
                (user_id, role_id, skill_id, status, progress_percentage)
            VALUES (%s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                status = VALUES(status),
                progress_percentage = VALUES(progress_percentage)
        """, (
            current_student_id,
            result["role_id"],
            result["skill_id"],
            status,
            progress_percentage
        ))

        connection.commit()

        return {
            "message": "Learning progress saved successfully.",
            "student_id": current_student_id,
            "target_role": target_role,
            "skill": skill_name,
            "status": status,
            "progress_percentage": progress_percentage
        }

    except HTTPException:
        raise

    except Exception as e:
        if connection:
            connection.rollback()

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =========================================================
# 9. GET SAVED SKILL PROGRESS
# =========================================================

@app.get("/get-skill-progress")
async def get_skill_progress(
    target_role: str,
    current_student_id: int = Depends(get_current_student_id)
):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                jr.role_name AS target_role,
                s.skill_name AS skill,
                usp.status,
                usp.progress_percentage,
                usp.updated_at
            FROM user_skill_progress usp
            JOIN job_roles jr
                ON usp.role_id = jr.role_id
            JOIN skills s
                ON usp.skill_id = s.skill_id
            WHERE usp.user_id = %s
              AND LOWER(jr.role_name) = LOWER(%s)
            ORDER BY s.skill_name
        """

        cursor.execute(
            query,
            (current_student_id, target_role)
        )

        rows = cursor.fetchall()

        return {
            "student_id": current_student_id,
            "target_role": target_role,
            "saved_progress": rows,
            "total_tracked_skills": len(rows)
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


# =========================================================
# GLOBAL CORS WRAPPER
# Keep this at the VERY END of the file.
# =========================================================

app = CORSMiddleware(
    app=app,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
