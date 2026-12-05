
def generate_career_pathways(recommendations):

    pathways = {
        "stronger_skill_overlap": [],
        "developing_skill_overlap": [],
        "more_skills_to_build": []
    }

    for role in recommendations:

        score = role["match_score"]

        if score >= 60:
            category = "stronger_skill_overlap"

            explanation = (
                "Your resume currently overlaps with many "
                "skills in this career profile."
            )

        elif score >= 30:
            category = "developing_skill_overlap"

            explanation = (
                "You have some relevant skills. Focus on "
                "building the missing core skills."
            )

        else:
            category = "more_skills_to_build"

            explanation = (
                "This career profile currently has a larger "
                "skill gap. Start with its core skills."
            )

        pathways[category].append({
            "role": role["role"],
            "category": role["category"],
            "match_score": score,
            "matched_skills": role["matched_skills"],
            "missing_core_skills": role["missing_core_skills"],
            "explanation": explanation
        })

    return pathways
