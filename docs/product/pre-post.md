# Pre and post instrument

Five reasoning questions, in two forms, for the pilot in
[pilot-checklist.md](pilot-checklist.md) §3. One form is used before the first
session and one after the second, a week later. The two forms ask the same five
ideas in new words, so a learner cannot answer from memory of the wording.

## Rules for the person running it

- Read each question aloud as written. Do not explain, hint or confirm.
- The learner answers alone. "Not sure" is a real answer and is recorded as one.
- No score is shown to the learner, before or after.
- Keep both sheets for every learner. They are the record of the change.
- The learner's own words for the exit question go in quotes, word for word.

## What the five items test

| Item | Class | Idea |
|---|---|---|
| 1 | 1 and 2 | A name holds a value; a second name copies it at that moment |
| 2 | 3 | In a chain, the first true test wins and the rest are skipped |
| 3 | 4 | The stop value is not a pass |
| 4 | 5 | Printing is not handing a value back |
| 5 | 6 | The last position is the count minus one |

## Pre form

**1.** A program runs these lines in order:

```
a = 3
b = a
a = 8
```

What does `b` hold at the end?

- A. 8 — it follows `a`
- B. 3 — it kept the value it was given
- C. Nothing yet
- D. Not sure

**2.** A chain of tests runs in this order: if the score is 60 or more, print
pass; else if the score is 90 or more, print top marks; else print try again.
The score is 95. What prints?

- A. top marks — 95 is the closest match
- B. pass — the first true test wins
- C. Both lines print
- D. Not sure

**3.** A loop starts a counter at 1 and repeats while the counter is less than
4. Each pass adds the counter to a total. What is the total?

- A. 10
- B. 6
- C. 3
- D. Not sure

**4.** A function prints `7` and has no return statement. The next line stores
the result of the call in `x`. What is in `x`?

- A. 7 — the printed value came back
- B. Nothing was handed back, so `x` holds no value
- C. The program stops with an error
- D. Not sure

**5.** A list holds three items. Which position holds the last item?

- A. 2
- B. 3
- C. 1
- D. Not sure

## Post form

The same five ideas, new words, new numbers.

**1.** A program runs these lines in order:

```
price = 12
saved = price
price = 20
```

What does `saved` hold at the end?

- A. 20 — it follows `price`
- B. 12 — it kept the value it was given
- C. Nothing yet
- D. Not sure

**2.** A chain of tests runs in this order: if the stock is more than 0, print
in stock; else if the stock is more than 100, print plenty; else print none.
The stock is 150. What prints?

- A. plenty — 150 is the closest match
- B. in stock — the first true test wins
- C. Both lines print
- D. Not sure

**3.** A loop starts a counter at 2 and repeats while the counter is less than
5. Each pass adds the counter to a total. What is the total?

- A. 14
- B. 9
- C. 7
- D. Not sure

**4.** A function writes `done` to the screen and has no return statement. The
next line stores the result of the call in `y`. What is in `y`?

- A. `done` — the text on screen came back
- B. Nothing was handed back, so `y` holds no value
- C. The program stops with an error
- D. Not sure

**5.** A list holds four items. Which position holds the last item?

- A. 4
- B. 3
- C. 5
- D. Not sure

## What each answer means

Correct answers are 1B, 2B, 3B, 4B and 5A on the pre form, and 1B, 2B, 3B, 4B
and 5B on the post form.

A wrong answer is not a lost point. It names the idea the learner holds, so the
session can start there:

| Item | A wrong answer shows | Where the class repairs it |
|---|---|---|
| 1, option A | The learner reads a name as a live link to another name, not a value copied at that moment | Class 2: variables and values |
| 2, option A | The learner expects the most specific test to win, not the first true one | Class 3: making decisions |
| 3, option A | The learner counts the stop value as a pass | Class 4: loops and boundaries |
| 3, option C | The learner drops a value from the range | Class 4: loops and boundaries |
| 4, option A | The learner treats what appeared on screen as the value handed back | Class 5: functions and return values |
| 4, option C | The learner expects a missing return to be an error | Class 5: functions and return values |
| 5, option B | The learner uses the count as the last position | Class 6: collections |
| 5, option C | The learner is one position short of the end | Class 6: collections |

"Not sure" is recorded as its own state. It is not wrong and not right: it says
the learner has not formed a model yet, which is what the first session is for.

## Reading the result

For each learner, compare the two sheets item by item, and record one of four
moves per item: right to right, wrong to right, right to wrong, wrong to wrong.
Treat "not sure" as not right.

The pilot succeeds when more learners move an item from not right to right than
move it the other way, across the five items. The report gives the count per
item, not one number for the group, because a single number would hide which
idea failed. No percentage is published for a group of 15.

## Before the first learner

- The five items are unseen by the learners: do not show them in a session.
- The sheets must not carry the learner's name in the app database; use the
  same code on the sheet and in the session notes.
- The answer log line in [pilot-checklist.md](pilot-checklist.md) §2 is not
  built yet. Until it is, these sheets are the record of the pre and post
  result, and the app's saved answers are the record of the practice between.
