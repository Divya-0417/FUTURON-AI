
from db_connection import get_db_connection

IMPORTANCE_POINTS = {
    "Core": 3,
    "Important": 2,
    "Optional": 1
}


def analyze_skill_gap(existing_skills, target_role):

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        query = """
            SELECT
                jr.role_name,
                jr.category,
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

        cursor.execute(query, (target_role,))
        rows = cursor.fetchall()

        if not rows:
            return None

        student_skills = {
            skill.strip().casefold()
            for skill in existing_skills
            if skill.strip()
        }

        matched_skills = []
        missing_skills = []
        missing_core_skills = []
        skill_profile = []

        total_weight = 0
        matched_weight = 0

        for row in rows:

            skill = row["skill_name"]
            importance = row["importance"]
            proficiency = row["proficiency_level"]
            weight = float(row["weight"] or 1.0)

            importance_points = IMPORTANCE_POINTS.get(
                importance, 1
            )

            final_weight = importance_points * weight
            total_weight += final_weight

            is_matched = skill.casefold() in student_skills

            if is_matched:
                matched_skills.append(skill)
                matched_weight += final_weight
            else:
                missing_skills.append(skill)

                if importance == "Core":
                    missing_core_skills.append(skill)

            skill_profile.append({
                "skill_name": skill,
                "importance": importance,
                "target_proficiency": proficiency,
                "weight": weight,
                "present_in_resume": is_matched
            })

        match_score = (
            matched_weight / total_weight * 100
            if total_weight else 0
        )

        return {
            "role": rows[0]["role_name"],
            "category": rows[0]["category"],
            "total_skills": len(rows),
            "matched_count": len(matched_skills),
            "missing_count": len(missing_skills),
            "match_score": round(match_score, 2),
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "missing_core_skills": missing_core_skills,
            "skill_profile": skill_profile,
            "score_note": (
                "This score measures skill overlap with the "
                "database career profile. It is not a hiring "
                "probability or a complete job-readiness score."
            )
        }

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()



