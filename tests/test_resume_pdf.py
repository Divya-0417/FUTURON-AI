
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parent.parent))

from skill_extractor import extract_skills_from_pdf

# Locate the existing sample PDF in the main project folder
project_folder = Path(__file__).resolve().parent.parent
pdf_path = project_folder / "resume_sample.pdf"

if not pdf_path.exists():
    print("PDF file not found:", pdf_path)

else:
    print("\nPDF RESUME ANALYSIS")
    print("-" * 40)

    detected_skills = extract_skills_from_pdf(str(pdf_path))

    print("\nDetected Skills:")

    for skill in detected_skills:
        print("-", skill)

    print("\nTotal Skills Detected:", len(detected_skills))
