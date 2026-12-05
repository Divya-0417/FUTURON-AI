
from pathlib import Path
from resume_parser import analyze_resume_sections
from skill_extractor import extract_skills_from_pdf
from skill_gap import analyze_skill_gap
from career_recommender import recommend_careers


print("\n" + "=" * 55)
print("       AI CAREER & PLACEMENT ASSISTANT")
print("=" * 55)


# Step 1: Get resume PDF
pdf_path = input(
    "\nEnter resume PDF path (or press Enter for resume_sample.pdf): "
).strip()

if not pdf_path:
    pdf_path = "resume_sample.pdf"

if not Path(pdf_path).is_file():
    print("\nError: PDF file not found.")
    raise SystemExit


# Step 2: Extract skills
print("\nAnalysing your resume...")

try:
    detected_skills = extract_skills_from_pdf(pdf_path)

except Exception as error:
    print("\nResume analysis failed:", error)
    raise SystemExit


print("\n" + "=" * 55)
print("              SKILLS IDENTIFIED")
print("=" * 55)

if detected_skills:
    for skill in detected_skills:
        print("-", skill)
else:
    print("No recognised technical skills found.")

print("\nTotal Skills:", len(detected_skills))
# Extract structured resume sections
print("\nExtracting resume sections...")

sections = analyze_resume_sections(pdf_path)

print("\n" + "=" * 55)
print("          RESUME PROFILE SUMMARY")
print("=" * 55)

for section, content in sections.items():

    if content:
        print(f"\n{section.upper()}")
        print("-" * 40)
        print(content)


# Step 3: Recommend careers
print("\nGenerating career recommendations...")

try:
    recommendations = recommend_careers(
        detected_skills,
        limit=10
    )

except Exception as error:
    print("\nCareer recommendation failed:", error)
    raise SystemExit


print("\n" + "=" * 55)
print("          TOP CAREER RECOMMENDATIONS")
print("=" * 55)

for rank, result in enumerate(recommendations, start=1):

    print(f"\n#{rank} {result['role']}")
    print("Category:", result["category"])
    print("Skill Match:", str(result["match_score"]) + "%")

    print("Matched Skills:", ", ".join(result["matched_skills"]))
    print("Missing Skills:", ", ".join(result["missing_skills"]))

    print(
        "Missing Core Skills:",
        ", ".join(result["missing_core_skills"])
    )

    print("-" * 55)


# Step 4: Select target role for source-wise skill-gap analysis
print("\nAVAILABLE SOURCE-BASED TARGET ROLES")
print("-" * 55)
print("1. Data Analyst")
print("2. Software Developer")

target_role = input(
    "\nEnter your target role (or press Enter to skip): "
).strip()


# Step 5: Generate source-wise skill-gap report
if target_role:

    if target_role not in ["Data Analyst", "Software Developer"]:
        print("\nInvalid role. Source-wise analysis skipped.")

    else:
        print("\nGenerating source-wise skill-gap report...")

        try:
            result = analyze_skill_gap(
                detected_skills,
                target_role
            )

            if result is None:
                print("Could not generate the report.")

            else:
                print("\n" + "=" * 55)
                print("           SOURCE-WISE SKILL GAP")
                print("=" * 55)

                print("Target Role:", result["role"])
                print(
                    "Skill Coverage:",
                    str(result["coverage"]) + "%"
                )

                print("\nMATCHED SKILLS")
                for skill in result["matched"]:
                    print("+", skill)

                print("\nSKILLS TO DEVELOP")
                for skill in result["missing"]:
                    print("-", skill)

                print("\nSOURCE-WISE ANALYSIS")

                for report in result["sources"]:
                    print("\nSource:", report["source"])
                    print(
                        "Coverage:",
                        str(report["coverage"]) + "%"
                    )

        except Exception as error:
            print("\nSkill-gap analysis failed:", error)


print("\n" + "=" * 55)
print("          ANALYSIS COMPLETED!")
print("=" * 55)

