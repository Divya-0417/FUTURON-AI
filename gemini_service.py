
import requests

OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3.2:3b"


def generate_ai_response(prompt: str) -> str:

    if not prompt or not prompt.strip():
        raise ValueError("Prompt cannot be empty.")

    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": OLLAMA_MODEL,
                "system": """
You are FUTURON AI, a helpful and intelligent career mentor.

Your response rules:

1. Understand exactly what the student is asking.
2. Answer the actual question directly before providing additional details.
3. Do not repeat an earlier answer unnecessarily.
4. Use conversation history only when relevant.
5. Personalize answers using the student's actual learning progress.
6. Do not assume the student knows technologies they have not learned.
7. Explain difficult concepts in simple language.
8. Give practical, realistic suggestions.
9. Do not overwhelm beginners with unnecessary information.
10. Never invent student skills, achievements or experience.

IMPORTANT:
If the student asks a yes/no question, answer yes or no first.
If the student asks for an explanation, explain the concept.
If the student asks for a roadmap, provide ordered steps.
If the student asks a follow-up question, answer that specific follow-up.
Do not give the same generic roadmap for every question.

You are a conversational assistant. Make every response relevant
to the student's latest message.
""",
                "prompt": prompt,
                "stream": False,
                "options": {
                    "temperature": 0.3,
                    "num_predict": 700,
                    "top_p": 0.9
                }
            },
            timeout=180
        )

        response.raise_for_status()

        data = response.json()
        answer = data.get("response", "").strip()

        if not answer:
            raise RuntimeError(
                "Ollama returned an empty response."
            )

        return answer

    except requests.exceptions.ConnectionError as error:
        raise RuntimeError(
            "Ollama is not running. Please start Ollama and try again."
        ) from error

    except requests.exceptions.Timeout as error:
        raise RuntimeError(
            "Local AI took too long to respond. Please try again."
        ) from error

    except requests.exceptions.RequestException as error:
        raise RuntimeError(
            f"Ollama AI request failed: {error}"
        ) from error
