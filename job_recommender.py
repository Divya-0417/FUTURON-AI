
from skill_extractor import extract_skills_from_pdf
from skill_gap import analyze_skill_gap, job_roles


# STEP 1: Read the student's resume
existing_skills = extract_skills_from_pdf("resume_sample.pdf")


# STEP 2: Create a recommendation function
def recommend_roles(student_skills):

    recommendations = []

    for role in job_roles:

        result = analyze_skill_gap(student_skills, role)

        recommendations.append({
            "role": role,
            "match": result["percentage"],
            "matched_skills": result["matched"],
            "missing_skills": result["missing"]
        })

    # STEP 3: Rank roles by match percentage
    recommendations.sort(
        key=lambda item: item["match"],
        reverse=True
    )

    return recommendations


# STEP 4: Generate recommendations
results = recommend_roles(existing_skills)


# STEP 5: Display recommendations
print("=" * 50)
print("       CAREER ROLE RECOMMENDATIONS")
print("=" * 50)

print("\nYour Existing Skills:", ", ".join(existing_skills))

for rank, item in enumerate(results, start=1):

    print(f"\nRank {rank}: {item['role']}")
    print("Skill Match:", item["match"], "%")
    print("Matching Skills:", ", ".join(item["matched_skills"]))
    print("Skills to Develop:", ", ".join(item["missing_skills"]))

print("\n" + "=" * 50)
