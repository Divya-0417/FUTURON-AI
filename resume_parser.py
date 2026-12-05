
from pypdf import PdfReader
import re


SECTION_HEADERS = {
    "education": [
        "education", "academic background", "educational qualification"
    ],
    "skills": [
        "skills", "technical skills", "key skills", "technologies"
    ],
    "projects": [
        "projects", "academic projects", "personal projects"
    ],
    "experience": [
        "experience", "work experience", "internships",
        "professional experience"
    ],
    "certifications": [
        "certifications", "certificates", "courses"
    ]
}


def extract_resume_text(pdf_path):
    reader = PdfReader(pdf_path)

    pages = []

    for page in reader.pages:
        text = page.extract_text(extraction_mode="layout") or ""
        pages.append(text)

    return "\n".join(pages)


def parse_resume_sections(text):

    sections = {
        "education": [],
        "skills": [],
        "projects": [],
        "experience": [],
        "certifications": [],
        "other": []
    }

    current_section = "other"

    for line in text.splitlines():

        cleaned_line = line.strip()

        if not cleaned_line:
            continue

        normalized = re.sub(r"[:\s]+$", "", cleaned_line).casefold()

        matched_section = None

        for section, headers in SECTION_HEADERS.items():
            if normalized in headers:
                matched_section = section
                break

        if matched_section:
            current_section = matched_section
        else:
            sections[current_section].append(cleaned_line)

    return {
        section: "\n".join(lines)
        for section, lines in sections.items()
    }


def analyze_resume_sections(pdf_path):

    text = extract_resume_text(pdf_path)

    return parse_resume_sections(text)


if __name__ == "__main__":

    pdf_path = "resume_sample.pdf"

    sections = analyze_resume_sections(pdf_path)

    print("\nRESUME SECTION EXTRACTION")
    print("=" * 50)

    for section, content in sections.items():

        print(f"\n{section.upper()}")
        print("-" * 40)
        print(content if content else "Not found")
