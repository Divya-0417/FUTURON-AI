
# AI Career & Placement Assistant
# Project 1 - Day 1

print("=" * 50)
print("       AI CAREER & PLACEMENT ASSISTANT")
print("=" * 50)

print("\nWelcome! Let's create your career profile.")

# Collect student information
student_name = input("\nEnter your name: ")
degree = input("Enter your degree: ")
target_role = input("Enter your target job role: ")

# Collect existing skills
skills = input("Enter your technical skills (comma separated): ")

# Convert the skills into a list
skill_list = skills.split(",")

print("\n" + "=" * 50)
print("           YOUR CAREER PROFILE")
print("=" * 50)

print("Student Name:", student_name)
print("Degree:", degree)
print("Target Role:", target_role)

print("\nYour Existing Skills:")

for skill in skill_list:
    print("-", skill.strip())

print("\nYour career profile has been created!")
print("Let's begin your placement preparation journey.")
