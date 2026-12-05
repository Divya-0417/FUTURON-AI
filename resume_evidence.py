
import re


def analyze_resume_evidence(sections, detected_skills):

    evidence = []

    section_mapping = {
        "skills": "Skills Section",
        "projects": "Project Evidence",
        "experience": "Work Experience",
        "certifications": "Certification Evidence"
    }

    for section_name, evidence_type in section_mapping.items():

        section_text = sections.get(section_name, "")

        if not section_text:
            continue

        for skill in detected_skills:

            pattern = (
                r"(?<!\w)"
                + re.escape(skill)
                + r"(?!\w)"
            )

            if re.search(pattern, section_text, re.IGNORECASE):

                evidence.append({
                    "skill": skill,
                    "evidence_type": evidence_type,
                    "source_section": section_name,
                    "evidence_text": section_text[:300]
                })

    skill_evidence = {}

    for item in evidence:

        skill = item["skill"]

        if skill not in skill_evidence:
            skill_evidence[skill] = []

        skill_evidence[skill].append(item["evidence_type"])

    return {
        "total_detected_skills": len(detected_skills),
        "skills_with_evidence": len(skill_evidence),
        "skills_without_section_evidence": [
            skill
            for skill in detected_skills
            if skill not in skill_evidence
        ],
        "evidence_details": evidence
    }

