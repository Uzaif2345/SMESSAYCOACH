"""
AI Feedback Engine
Owner: Backend dev

Sends a submission + rubric to the chosen LLM API and returns
structured scores + examples ready to store in feedback_reports.

TODO once Waleed's LLM comparison is finalized:
  - Confirm provider (currently wired for Anthropic's Messages API)
  - Adjust rubric weights below if research suggests changes
  - Add retry/timeout/error handling for production use
"""

import json
from typing import Any

from anthropic import Anthropic

from app.core.config import settings

ESSAY_RUBRIC = [
    {"key": "grammar_score", "name": "Grammar & Language", "weight": 0.20},
    {"key": "structure_score", "name": "Structure & Organisation", "weight": 0.25},
    {"key": "argument_score", "name": "Argument Quality", "weight": 0.30},
    {"key": "relevance_score", "name": "Relevance & Coverage", "weight": 0.15},
    {"key": "presentation_score", "name": "Presentation", "weight": 0.10},
]

PRECIS_RUBRIC = [
    {"key": "compression_score", "name": "Compression Accuracy", "weight": 0.30},
    {"key": "meaning_score", "name": "Meaning Preservation", "weight": 0.35},
    {"key": "grammar_score", "name": "Grammar & Language", "weight": 0.20},
    {"key": "coherence_score", "name": "Coherence", "weight": 0.15},
]

_client: Anthropic | None = None


def _get_client() -> Anthropic:
    global _client
    if _client is None:
        _client = Anthropic(api_key=settings.LLM_API_KEY)
    return _client


def _build_rubric_prompt(submission_type: str, submission_content: str, prompt_title: str, prompt_body: str) -> str:
    rubric = ESSAY_RUBRIC if submission_type == "essay" else PRECIS_RUBRIC
    rubric_text = "\n".join(f"- {d['name']} ({int(d['weight'] * 100)}%)" for d in rubric)

    return f"""You are an expert CSS/PMS examiner grading a student's {submission_type}.

PROMPT: {prompt_title}
{prompt_body}

STUDENT SUBMISSION:
{submission_content}

Evaluate the submission against this rubric:
{rubric_text}

Respond ONLY with valid JSON in this exact shape, no extra text, no markdown fences:
{{
  "scores": {{"<dimension_key>": <0-100>, ...}},
  "overall_score": <0-100>,
  "examples": [
    {{"dimension": "<name>", "quote_from_submission": "<short excerpt>", "comment": "<specific feedback>"}}
  ]
}}"""


def _call_llm(prompt_text: str) -> dict[str, Any]:
    client = _get_client()
    response = client.messages.create(
        model=settings.LLM_MODEL,
        max_tokens=1500,
        messages=[{"role": "user", "content": prompt_text}],
    )
    text_block = next(block.text for block in response.content if block.type == "text")
    return json.loads(text_block)


def generate_feedback(submission_type: str, submission_content: str, prompt_title: str, prompt_body: str) -> dict[str, Any]:
    rubric = ESSAY_RUBRIC if submission_type == "essay" else PRECIS_RUBRIC
    prompt_text = _build_rubric_prompt(submission_type, submission_content, prompt_title, prompt_body)

    llm_result = _call_llm(prompt_text)
    scores = llm_result.get("scores", {})

    details = {
        "dimension_scores": scores,
        "examples": llm_result.get("examples", []),
        "rubric_used": [{"name": d["name"], "weight": d["weight"]} for d in rubric],
    }

    return {
        "grammar_score": scores.get("grammar_score"),
        "structure_score": scores.get("structure_score"),
        "argument_score": scores.get("argument_score"),
        "vocabulary_score": scores.get("vocabulary_score"),
        "compression_score": scores.get("compression_score") if submission_type == "precis" else None,
        "overall_score": llm_result.get("overall_score"),
        "details": details,
    }
