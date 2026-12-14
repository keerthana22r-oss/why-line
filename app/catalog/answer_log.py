"""One line on the `whyline.answers` logger for each saved answer.

The pilot joins the pre/post questions to mastery, so each answer leaves a line
in the host log as well as a row in the database. Django's stream handler
writes to stderr, which Render and any container keep with stdout. The line carries the device
key, not a name: the consent text says answers are keyed to a random number in
a cookie. It carries no score, because the app has none.

Format, all on one line:

    answer learner=<key> class=<slug> question=<id> language=<id|none>
    choice=<choice> correct=0|1 unsure=0|1 hints=<n> mastery=<state|none>
    source=web|api

Read it with the usual tools: `grep '^answer ' log` then split on spaces and
on `=`.
"""

import logging

logger = logging.getLogger("whyline.answers")

SAFE = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-.")


def _safe(value) -> str:
    """A value with no space or `=`, so the line splits the same way every time."""
    text = str(value)
    return "".join(char if char in SAFE else "_" for char in text) or "-"


def log_answer(attempt, source: str, mastery: str = "") -> None:
    """Write the line for one saved `Attempt`. Call it after the row exists."""
    logger.info(
        "answer learner=%s class=%s question=%s language=%s choice=%s "
        "correct=%d unsure=%d hints=%d mastery=%s source=%s",
        _safe(attempt.learner_key),
        _safe(attempt.question.concept.slug),
        attempt.question_id,
        _safe(attempt.language_id or "none"),
        _safe(attempt.choice),
        int(attempt.correct),
        int(attempt.unsure),
        attempt.hints_used,
        _safe(mastery or "none"),
        _safe(source),
    )
