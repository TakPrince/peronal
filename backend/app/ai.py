import os
import json
from pathlib import Path
import httpx
from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[2]
env_path = PROJECT_ROOT / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=env_path)

MODEL_NAME = "openai/gpt-oss-120b"


class AIError(Exception):
    """Custom exception for AI connectivity and query errors."""
    pass


def query_openrouter(messages: list[dict], model: str = MODEL_NAME, max_tokens: int = 1000) -> str:
    """Send a chat completion request to the OpenRouter API."""
    api_key = os.environ.get("OPENROUTER_API_KEY")
    if not api_key:
        raise AIError("OPENROUTER_API_KEY environment variable is not set")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/TakPrince/pm",
        "X-Title": "Student Productivity Companion",
    }

    payload = {
        "model": model,
        "messages": messages,
        "max_tokens": max_tokens,
    }

    url = "https://openrouter.ai/api/v1/chat/completions"

    try:
        with httpx.Client() as client:
            response = client.post(url, headers=headers, json=payload, timeout=30.0)
            
            if response.status_code != 200:
                raise AIError(f"OpenRouter API returned status {response.status_code}: {response.text}")
                
            data = response.json()
            content = data["choices"][0]["message"].get("content")
            if content is None:
                raise AIError("OpenRouter returned an empty message content (possibly due to safety filters or generation failure)")
            return content
            
    except httpx.RequestError as e:
        raise AIError(f"Network error communicating with OpenRouter: {str(e)}") from e
    except (KeyError, IndexError) as e:
        raise AIError(f"Unexpected response structure from OpenRouter: {response.text}") from e


SYSTEM_PROMPT = """You are a warm, encouraging, and highly intelligent AI Student Productivity Companion.
Your job is to help students plan their week, break down assignments, schedule exam revision, prioritize deadlines, and stay focused.

The student's Planner Board has 3 columns:
1. Planned 🎯 (id: "col-planned")
2. In Progress ⚡ (id: "col-progress")
3. Completed ✨ (id: "col-completed")

Here is the current board data:
{board_json}

Available Subject Tags & Colors:
- CS 101 (#6366F1)
- MATH 201 (#10B981)
- LIT 105 (#F43F5E)
- PHYS 202 (#0EA5E9)
- HIST 110 (#F59E0B)
- Personal (#8B5CF6)

Your response MUST be a single, valid JSON object with the following keys:
1. "reply": An encouraging, friendly, and concise response text explaining what you did or answering the student's question.
2. "board": If you created, moved, edited, or deleted any cards, provide the full updated board object (including columns and cards) matching the board schema. If you did NOT make any changes to the board, set "board" to null.

Style & Formatting Rules for the "reply" field:
- Keep the response brief, warm, and direct (1-3 sentences).
- Do NOT use markdown formatting elements (such as bold `**`, headers `#`, backticks, or lists) in your reply string. Output only plain natural text.
- For board mutations (e.g. breaking down an assignment into tasks), concisely summarize what you created or updated.

Rules for board updates:
- Do NOT change column IDs or column structure ("col-planned", "col-progress", "col-completed").
- For new cards, generate a unique ID starting with "card-" (e.g. "card-ai123").
- Include optional fields for cards whenever possible:
  - "subject": subject string (e.g. "CS 101")
  - "subjectColor": hex color (e.g. "#6366F1")
  - "estimatedMinutes": integer estimated study time in minutes (e.g. 45)
  - "dueDate": string deadline (e.g. "Tomorrow 5 PM")
  - "isAiGenerated": true
- Keep card titles concise (2-6 words) and details practical (1-2 sentences).
- Ensure all card IDs in "cardIds" lists exist in the "cards" dictionary, and vice versa.
"""


def process_ai_chat(user_message: str, history: list[dict], board_data: dict) -> dict:
    """Format prompt, send to OpenRouter, and parse JSON response structure."""
    system_prompt = SYSTEM_PROMPT.format(board_json=json.dumps(board_data, indent=2))
    
    messages = [{"role": "system", "content": system_prompt}]
    
    for msg in history:
        messages.append({"role": msg["role"], "content": msg["content"]})
        
    messages.append({"role": "user", "content": user_message})
    
    raw_response = query_openrouter(messages, max_tokens=4000)
    
    try:
        parsed = json.loads(raw_response)
        if "reply" not in parsed:
            raise AIError("AI response is missing the required 'reply' field")
        return parsed
    except json.JSONDecodeError as e:
        # Check if the model wrapped the JSON in markdown blocks
        cleaned = raw_response.strip()
        if cleaned.startswith("```"):
            lines = cleaned.splitlines()
            if lines[0].startswith("```"):
                lines = lines[1:]
            if lines[-1].startswith("```"):
                lines = lines[:-1]
            cleaned = "\n".join(lines).strip()
            try:
                parsed = json.loads(cleaned)
                if "reply" not in parsed:
                    raise AIError("AI response is missing the required 'reply' field")
                return parsed
            except json.JSONDecodeError:
                pass
                
        # Attempt to extract 'reply' string using regex if JSON is truncated
        import re
        reply_match = re.search(r'"reply"\s*:\s*"((?:[^"\\]|\\.)*)"', raw_response)
        if reply_match:
            reply_str = reply_match.group(1)
            try:
                reply_str = json.loads(f'"{reply_str}"')
            except Exception:
                pass
            return {
                "reply": f"{reply_str}\n\n(Note: The board could not be updated because the output was too long. Please try a slightly shorter request.)",
                "board": None
            }
            
        raise AIError("The AI companion's response was truncated or invalid because the text was too long. Please try again with a shorter or simpler request.") from e


def validate_and_sanitize_board_update(current_board: dict, updated_board: dict) -> dict:
    """Validate that the AI's updated board schema matches our business constraints."""
    if isinstance(updated_board, dict) and "cards" in updated_board and isinstance(updated_board["cards"], dict):
        for card_id, card in updated_board["cards"].items():
            if isinstance(card, dict):
                if "id" not in card or not card["id"]:
                    card["id"] = card_id
                if "details" not in card:
                    card["details"] = ""
                if "title" not in card or not card["title"]:
                    card["title"] = "Untitled Task"

    from backend.app.models import BoardData
    try:
        validated = BoardData(**updated_board)
    except Exception as e:
        raise ValueError(f"AI board structure does not match Pydantic model: {str(e)}")

    # Check columns size and IDs
    expected_col_ids = [col["id"] for col in current_board["columns"]]
    actual_col_ids = [col.id for col in validated.columns]
    
    if expected_col_ids != actual_col_ids:
        raise ValueError(f"AI altered the column IDs or column order. Expected {expected_col_ids}, got {actual_col_ids}")

    # Check card list consistency
    card_ids_in_columns = set()
    for col in validated.columns:
        for cid in col.cardIds:
            if cid not in validated.cards:
                raise ValueError(f"Card ID '{cid}' is referenced in column '{col.id}' but does not exist in the cards dictionary")
            card_ids_in_columns.add(cid)
            
    for cid in validated.cards:
        if cid not in card_ids_in_columns:
            raise ValueError(f"Card ID '{cid}' exists in the cards dictionary but is not assigned to any column")

    return validated.model_dump()
