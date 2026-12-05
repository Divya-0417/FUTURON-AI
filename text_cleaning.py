
from pypdf import PdfReader
import re

# Step 1: Read the PDF
reader = PdfReader("resume_sample.pdf")

# Step 2: Extract text
raw_text = ""

for page in reader.pages:
    raw_text += page.extract_text(extraction_mode="layout") + "\n"

print("BEFORE CLEANING:")
print(raw_text)

# Step 3: Clean the text while preserving line breaks
lines = raw_text.splitlines()

cleaned_lines = []

for line in lines:
    cleaned_line = re.sub(r"\s+", " ", line).strip()

    if cleaned_line:
        cleaned_lines.append(cleaned_line)

cleaned_text = "\n".join(cleaned_lines)

# Step 4: Display cleaned text
print("\nAFTER CLEANING:")
print(cleaned_text)

