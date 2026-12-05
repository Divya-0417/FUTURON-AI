
PRIORITY_ORDER = {
    "Core": 1,
    "Important": 2,
    "Optional": 3
}


def generate_skill_priorities(career_fit):

    if not career_fit:
        return None

    missing_skills = career_fit.get("missing_skills", [])
    skill_profile = career_fit.get("skill_profile", [])

    priority_list = []

    for item in skill_profile:

        skill_name = item["skill_name"]

        if skill_name not in missing_skills:
            continue

        importance = item["importance"]

        if importance == "Core":
            reason = (
                "This is a core skill for the selected career. "
                "Prioritise learning it."
            )

        elif importance == "Important":
            reason = (
                "This skill strengthens your career profile "
                "and supports important job responsibilities."
            )

        else:
            reason = (
                "This is an additional skill that can improve "
                "your profile after core skills."
            )

        priority_list.append({
            "skill": skill_name,
            "importance": importance,
            "target_proficiency": item["target_proficiency"],
            "priority": PRIORITY_ORDER.get(importance, 3),
            "reason": reason
        })

    priority_list.sort(
        key=lambda item: (
            item["priority"],
            item["skill"].casefold()
        )
    )

    for index, item in enumerate(priority_list, start=1):
        item["learning_order"] = index

    return {
        "target_role": career_fit.get("role"),
        "total_missing_skills": len(priority_list),
        "core_priority_count": sum(
            1 for item in priority_list
            if item["importance"] == "Core"
        ),
        "learning_priorities": priority_list
    }
