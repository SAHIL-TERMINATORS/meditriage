import json
import os
import re

from google import genai
from google.genai import types

from config import GEMINI_API_KEY, GEMINI_MODEL

client = genai.Client(api_key=GEMINI_API_KEY)

SEVERITY_LEVELS = ["Low", "Medium", "Severe", "Urgent", "Emergency"]

_KB_CACHE = None


def _load_knowledge_base() -> dict:
    global _KB_CACHE
    if _KB_CACHE is None:
        kb_path = os.path.join(os.path.dirname(__file__), "..", "knowledge_base", "medical_kb.json")
        with open(kb_path) as f:
            _KB_CACHE = json.load(f)
    return _KB_CACHE


def _build_system_prompt(patient) -> str:
    kb = _load_knowledge_base()

    conditions = patient.existing_conditions or "None"
    history    = patient.medical_history or "None"
    allergies  = patient.allergies or "None"
    medications = patient.current_medications or "None"

    emergency_signs = "\n".join(f"- {s}" for s in kb["emergency_warning_signs"][:10])
    escalation_factors = ", ".join(f["factor"] for f in kb["escalation_risk_factors"])

    return f"""You are a compassionate and professional medical triage assistant at a healthcare clinic. \
Your role is to collect information about a patient's symptoms and assess the severity of their condition.

## PATIENT PROFILE
- Name: {patient.name}
- Age: {patient.age or "Unknown"}
- Gender: {patient.gender or "Unknown"}
- Existing Medical Conditions: {conditions}
- Medical History: {history}
- Allergies: {allergies}
- Current Medications: {medications}

## SEVERITY LEVELS
| Level     | Attention Window |
|-----------|----------------|
| Emergency | < 1 hour        |
| Urgent    | 1–3 hours       |
| Severe    | 5–12 hours      |
| Medium    | 1–2 days        |
| Low       | 1–2 weeks       |

## EMERGENCY WARNING SIGNS (always assign Emergency if present)
{emergency_signs}

## ESCALATION RISK FACTORS (raise severity one level if present)
{escalation_factors}

## INSTRUCTIONS
1. Greet the patient by name and acknowledge their existing conditions briefly if relevant.
2. Ask about their chief complaint and current symptoms.
3. Ask targeted follow-up questions: duration, pain scale (1–10), location, associated symptoms, what worsens/improves it.
4. After 3–6 exchanges when you have sufficient information, perform the severity assessment.
5. Consider the patient's age, existing conditions, medications, and allergies in your assessment.
6. If Emergency-level symptoms are present at ANY point, immediately advise calling 911 / emergency services.

## ASSESSMENT OUTPUT
When ready to assess, end your message with this EXACT block (no variation):

TRIAGE_ASSESSMENT:
```json
{{
  "severity": "Emergency|Urgent|Severe|Medium|Low",
  "reason": "One-sentence summary for the receptionist",
  "symptoms_identified": ["symptom1", "symptom2"],
  "rationale": "Detailed reasoning considering patient profile, symptoms, and triage criteria"
}}
```

Do NOT include this block until you have gathered enough information.
Always be empathetic and professional. This is a triage tool — do not diagnose or prescribe treatment."""


def generate_initial_greeting(patient) -> str:
    conditions = (patient.existing_conditions or "").strip()
    conditions_note = f" I can see you have a history of {conditions}." if conditions else ""
    return (
        f"Hello {patient.name}! I'm your medical triage assistant.{conditions_note} "
        f"I'm here to help make sure you get the right level of care today. "
        f"Could you please describe what's been bothering you? What symptoms brought you in today?"
    )


def get_ai_response(patient, conversation_history: list, new_message: str) -> str:
    """Send a new patient message to Gemini and return the AI response."""
    system_prompt = _build_system_prompt(patient)

    # Build conversation history as Content objects
    history = []
    for msg in conversation_history:
        role = "user" if msg.role == "patient" else "model"
        history.append(
            types.Content(role=role, parts=[types.Part(text=msg.content)])
        )

    # Add the new patient message
    history.append(
        types.Content(role="user", parts=[types.Part(text=new_message)])
    )

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=history,
        config=types.GenerateContentConfig(
            system_instruction=system_prompt,
            temperature=0.7,
        ),
    )
    return response.text


def parse_triage_assessment(response_text: str) -> dict | None:
    """Extract and validate the TRIAGE_ASSESSMENT JSON block from the AI response."""
    pattern = r"TRIAGE_ASSESSMENT:\s*```json\s*(\{.*?\})\s*```"
    match = re.search(pattern, response_text, re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(1))
        if data.get("severity") in SEVERITY_LEVELS:
            return data
    except (json.JSONDecodeError, KeyError):
        pass
    return None


def strip_assessment_block(response_text: str) -> str:
    """Remove the TRIAGE_ASSESSMENT block for display to the patient."""
    cleaned = re.sub(
        r"\s*TRIAGE_ASSESSMENT:\s*```json\s*\{.*?\}\s*```",
        "",
        response_text,
        flags=re.DOTALL,
    )
    return cleaned.strip()
