
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))

from skill_extractor import get_skill_catalog, extract_skills

catalog = get_skill_catalog()

test_cases = [
    {
        "name": "Alias recognition",
        "text": "I know JS, CPP and Python 3.",
        "expected": ["Python", "C++", "JavaScript"]
    },
    {
        "name": "C and C++ distinction",
        "text": "I know C and C++ programming.",
        "expected": ["C", "C++"]
    },
    {
        "name": "Repeated skills",
        "text": "Python, Python, SQL, Python and SQL.",
        "expected": ["Python", "SQL"]
    },
    {
        "name": "Avoid partial matches",
        "text": "I enjoy Reacting to challenges.",
        "expected": []
    },
    {
        "name": "Java and JavaScript distinction",
        "text": "I know Java and JavaScript.",
        "expected": ["Java", "JavaScript"]
    }
]

print("\nSKILL EXTRACTION TEST REPORT")
print("=" * 45)

passed = 0

for test in test_cases:

    actual = extract_skills(test["text"], catalog)

    success = set(actual) == set(test["expected"])

    if success:
        passed += 1
        status = "PASS"
    else:
        status = "FAIL"

    print(f"\nTest: {test['name']}")
    print("Expected:", test["expected"])
    print("Actual:", actual)
    print("Status:", status)

print("\n" + "=" * 45)
print(f"RESULT: {passed}/{len(test_cases)} tests passed")
