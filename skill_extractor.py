
from pypdf import PdfReader
from db_connection import get_db_connection
import re


def get_skill_catalog():

    connection = None
    cursor = None

    try:
        connection = get_db_connection()

        cursor = connection.cursor()

        query = """
            SELECT
                s.skill_name,
                a.alias_name
            FROM skills s
            LEFT JOIN skill_aliases a
            ON s.skill_id = a.skill_id
            ORDER BY s.skill_id
        """

        cursor.execute(query)
        rows = cursor.fetchall()

        catalog = {}

        for skill_name, alias in rows:

            if skill_name not in catalog:
                catalog[skill_name] = []

            if alias:
                catalog[skill_name].append(alias)

        return catalog

    finally:
        if cursor:
            cursor.close()

        if connection and connection.is_connected():
            connection.close()


def skill_matches(text, skill):

    pattern = r"(?<!\w)" + re.escape(skill) + r"(?!\w)"

    # Prevent C from matching the C in C++
    if skill.upper() == "C":
        pattern = r"(?<!\w)C(?!\w|\s*\+\+)"

    return re.search(pattern, text, re.IGNORECASE) is not None


def extract_skills(text, skill_catalog):

    detected_skills = []

    for skill_name, aliases in skill_catalog.items():

        all_names = [skill_name] + aliases

        for name in all_names:

            if skill_matches(text, name):
                detected_skills.append(skill_name)
                break

    return detected_skills


def extract_skills_from_pdf(pdf_path):

    reader = PdfReader(pdf_path)

    raw_text = ""

    for page in reader.pages:

        page_text = page.extract_text(extraction_mode="layout") or ""

        raw_text += page_text + "\n"

    cleaned_text = re.sub(r"\s+", " ", raw_text).strip()

    skill_catalog = get_skill_catalog()

    return extract_skills(cleaned_text, skill_catalog)


if __name__ == "__main__":

    catalog = get_skill_catalog()

    print("\nDATABASE-DRIVEN SKILL EXTRACTION TEST")
    print("-" * 45)

    test_resume = """
    I know Python 3, JS, SQL, CPP, MS Excel,
    React, and Data Structures and Algorithms.
    """

    detected = extract_skills(test_resume, catalog)

    print("Test Resume:", test_resume)

    print("\nRecognised Canonical Skills:")

    for skill in detected:
        print("-", skill)

    print("\nTotal Skills Detected:", len(detected))

    print("\nACTUAL PDF TEST")
    print("-" * 45)

    pdf_skills = extract_skills_from_pdf("resume_sample.pdf")

    print("Skills detected from PDF:")

    for skill in pdf_skills:
        print("-", skill)

    print("\nTotal PDF Skills:", len(pdf_skills))


