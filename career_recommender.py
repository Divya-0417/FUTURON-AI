
from db_connection import get_db_connection


IMPORTANCE_POINTS = {
    "Core": 3,
    "Important": 2,
    "Optional": 1
}


def get_career_profiles():
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            SELECT
                jr.role_name,
                jr.category,
                s.skill_name,
                rsp.importance,
                rsp.proficiency_level,
                rsp.weight
            FROM role_skill_profiles rsp
            JOIN job_roles jr ON rsp.role_id = jr.role_id
            JOIN skills s ON rsp.skill_id = s.skill_id
            ORDER BY jr.role_name, s.skill_name
        """

        cursor.execute(query)
        rows = cursor.fetchall()

        profiles = {}

        for role_name, category, skill, importance, proficiency, weight in rows:
            if role_name not in profiles:
                profiles[role_name] = {
                    "category": category,
                    "skills": []
                }

            profiles[role_name]["skills"].append({
                "skill": skill,
                "importance": importance,
                "proficiency": proficiency,
                "weight": float(weight or 1.0)
            })

        return profiles

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


def recommend_careers(student_skills, limit=10):

    student_skills = {
        skill.strip().casefold()
        for skill in student_skills
        if skill.strip()
    }

    profiles = get_career_profiles()
    recommendations = []

    for role_name, profile in profiles.items():

        role_skills = profile["skills"]

        total_weight = 0
        matched_weight = 0

        matched_skills = []
        missing_skills = []
        missing_core_skills = []

        for item in role_skills:

            skill = item["skill"]
            importance = item["importance"]
            database_weight = item["weight"]

            importance_points = IMPORTANCE_POINTS.get(importance, 1)

            final_weight = importance_points * database_weight

            total_weight += final_weight

            if skill.casefold() in student_skills:

                matched_weight += final_weight
                matched_skills.append(skill)

            else:

                missing_skills.append(skill)

                if importance == "Core":
                    missing_core_skills.append(skill)

        match_score = (
            (matched_weight / total_weight) * 100
            if total_weight > 0
            else 0
        )

        recommendations.append({
            "role": role_name,
            "category": profile["category"],
            "match_score": round(match_score, 2),
            "matched_skills": sorted(matched_skills),
            "missing_skills": sorted(missing_skills),
            "missing_core_skills": sorted(missing_core_skills),
            "total_skills": len(role_skills)
        })

    recommendations.sort(
        key=lambda item: item["match_score"],
        reverse=True
    )

    return recommendations[:limit]


if __name__ == "__main__":

    # Temporary test profile
    
    sample_skills = [
    "Java",
    "OOP",
    "DSA",
    "Git",
    "JavaScript",
    "HTML",
    "CSS",
    "SQL",
    "REST API",
    "Debugging"
]
    

    results = recommend_careers(sample_skills, limit=10)

    print("\nAI CAREER RECOMMENDATION ENGINE")
    print("=" * 55)

    for rank, result in enumerate(results, start=1):

        print(f"\n#{rank} {result['role']}")
        print(f"Category: {result['category']}")
        print(f"Skill Match: {result['match_score']}%")

        print("Matched Skills:", result["matched_skills"])
        print("Missing Skills:", result["missing_skills"])
        print("Missing Core Skills:", result["missing_core_skills"])

        print("-" * 55)
