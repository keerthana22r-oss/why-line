"""One line on the `whyline.answers` logger for each saved answer.

The pilot joins the pre/post questions to mastery by the date and the device
key, so each saved answer leaves one line in the host log:

    answer date=2026-12-14 learner=<key> class=<slug> question=<id> language=<id|none> choice=<choice> correct=0|1 mastery=<state|none>

The line holds the device key, not a name, and no score: the consent text says
answers are keyed to a random number in a cookie. Split the line on spaces, then
on `=`.
"""

import logging
import re

logger = logging.getLogger("whyline.answers")

# The learner key comes from a cookie or from the API, so it can hold anything.
# Keep every value on one line, or a key could add a second line to the log.
UNSAFE = re.compile(r"[^A-Za-z0-9_.-]")


def log_answer(attempt, mastery: str) -> None:
    """Write the line for one saved `Attempt`. Call it after the row exists."""
    logger.info(
        "answer date=%s learner=%s class=%s question=%s language=%s choice=%s correct=%d mastery=%s",
        attempt.created_at.date().isoformat(),
        UNSAFE.sub("_", attempt.learner_key),
        attempt.question.concept.slug,
        attempt.question_id,
        attempt.language_id or "none",
        UNSAFE.sub("_", attempt.choice),
        int(attempt.correct),
        mastery or "none",
    )
