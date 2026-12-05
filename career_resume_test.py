
from skill_extractor import extract_skills_from_pdf
from career_recommender import recommend_careers


resume_path = "resume_sample.pdf"

# Step 1: Extract skills from the actual PDF resume
student_skills = extract_skills_from_pdf(resume_path)

print("\nSKILLS DETECTED FROM RESUME")
print("=" * 50)
print(student_skills)

# Step 2: Generate career recommendations
recommendations = recommend_careers(student_skills, limit=10)

print("\nCAREER RECOMMENDATIONS FROM RESUME")
print("=" * 50)

for rank, result in enumerate(recommendations, start=1):

    print(f"\n#{rank} {result['role']}")
    print(f"Category: {result['category']}")
    print(f"Match Score: {result['match_score']}%")
    print(f"Matched Skills: {result['matched_skills']}")
    print(f"Missing Skills: {result['missing_skills']}")
    print(f"Core Skill Gaps: {result['missing_core_skills']}")
    print("-" * 50)
