
from pypdf import PdfReader

# Open the PDF file
reader = PdfReader("resume_sample.pdf")

# Get the number of pages
print("Total Pages:", len(reader.pages))

# Extract text from the PDF
for page_number, page in enumerate(reader.pages, start=1):

    text = page.extract_text()

    print("\nPage:", page_number)
    print(text)
