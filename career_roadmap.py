LEARNING_ACTIONS = {
    "Excel": "Practise formulas, sorting, filtering and PivotTables.",
    "Exploratory Data Analysis": "Explore datasets and identify patterns, trends and outliers.",
    "Statistics": "Learn descriptive statistics, probability and hypothesis testing.",
    "Communication": "Practise explaining technical findings clearly.",
    "Data Cleaning": "Clean datasets by handling missing values and duplicates.",
    "Data Visualization": "Create charts and dashboards from real datasets.",
    "Power BI": "Build interactive dashboards using Power BI."
}
LEARNING_DURATION = {
    "Excel": "2 weeks",
    "Exploratory Data Analysis": "3 weeks",
    "Statistics": "3 weeks",
    "Communication": "2 weeks",
    "Data Cleaning": "2 weeks",
    "Data Visualization": "2 weeks",
    "Power BI": "3 weeks"
}
LEARNING_MILESTONES = {
    "Excel": "Complete a spreadsheet analysis using formulas and PivotTables.",
    "Exploratory Data Analysis": "Analyse a dataset and document at least five findings.",
    "Statistics": "Solve practical problems involving descriptive statistics and probability.",
    "Communication": "Present a data analysis project in a clear 3-minute explanation.",
    "Data Cleaning": "Clean a dataset and document the corrections made.",
    "Data Visualization": "Create a dashboard with at least five meaningful visualizations.",
    "Power BI": "Build and publish an interactive Power BI dashboard."
}
ROADMAP_STAGES = {
    "Core": "Foundation",
    "Important": "Skill Development",
    "Optional": "Advanced Learning"
}


def generate_career_roadmap(career_fit):

    if not career_fit:
        return None

    skill_profile = career_fit.get("skill_profile", [])

    roadmap = {
        "Foundation": [],
        "Skill Development": [],
        "Advanced Learning": []
    }

    for item in skill_profile:

        if item["present_in_resume"]:
            continue

        skill = item["skill_name"]
        importance = item["importance"]

        stage = ROADMAP_STAGES.get(
            importance,
            "Advanced Learning"
        )

        roadmap[stage].append({
            "skill": skill,
            "importance": importance,
            "target_proficiency": item["target_proficiency"],
            "learning_action": LEARNING_ACTIONS.get(
                skill,
                f"Learn the fundamentals and practise {skill}."
            ),
            "estimated_duration": LEARNING_DURATION.get(
    skill,
    "Duration to be determined"
),
"milestone": LEARNING_MILESTONES.get(
    skill,
    f"Complete a practical exercise using {skill}."
),
            "status": "Not Started",
"progress": 0
        })

    return {
        "target_role": career_fit["role"],
        "roadmap": roadmap,
        "total_skills_to_learn": sum(
            len(skills) for skills in roadmap.values()
        )
    }