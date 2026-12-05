
from skill_extractor import extract_skills_from_pdf
from skill_gap import analyze_skill_gap

# Learning plans for each technical skill
learning_plans = {

    "DSA": {
        "duration": "14 days",
        "topics": "Arrays, Linked Lists, Stacks, Queues and Searching"
    },

    "Git": {
        "duration": "3 days",
        "topics": "Git basics, commits, branches and GitHub"
    },

    "OOP": {
        "duration": "5 days",
        "topics": "Classes, Objects, Inheritance and Polymorphism"
    },

    "Excel": {
        "duration": "5 days",
        "topics": "Formulas, Functions, Pivot Tables and Charts"
    },

    "Power BI": {
        "duration": "7 days",
        "topics": "Data Import, Power Query, DAX and Dashboards"
    },

    "Statistics": {
        "duration": "7 days",
        "topics": "Mean, Median, Probability and Hypothesis Testing"
    },

    "Data Visualization": {
        "duration": "4 days",
        "topics": "Charts, Graphs and Data Storytelling"
    }
}


# Step 1: Read the student's resume
existing_skills = extract_skills_from_pdf("resume_sample.pdf")


# Step 2: Get target role
target_role = input("Enter your target role: ").strip()

result = analyze_skill_gap(existing_skills, target_role)


# Step 3: Generate learning roadmap
if result is None:

    print("Invalid job role.")

elif not result["missing"]:

    print("Congratulations! No skill gaps found in our current checklist.")

else:

    print("\n" + "=" * 50)
    print("       PERSONALIZED LEARNING ROADMAP")
    print("=" * 50)

    print("Target Role:", target_role)
    print("Current Skill Match:", result["percentage"], "%")

    print("\nYOUR LEARNING PLAN")
    print("-" * 50)

    for number, skill in enumerate(result["missing"], start=1):

        plan = learning_plans.get(skill)

        if plan:

            print(f"\nStep {number}: Learn {skill}")
            print("Duration:", plan["duration"])
            print("Topics:", plan["topics"])

        else:
            print(f"\nStep {number}: Learn {skill}")
            print("A detailed learning plan will be added soon.")

    print("\n" + "=" * 50)
