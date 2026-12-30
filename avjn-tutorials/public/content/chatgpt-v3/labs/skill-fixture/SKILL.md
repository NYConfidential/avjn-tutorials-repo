---
name: review-release-evidence
description: Summarize a synthetic release evidence record when a candidate SHA and check results are supplied.
---

# Review release evidence

Use the provided evidence JSON as the only input. Read the candidate SHA and separate passed, failed and blocked checks.

1. Require the full candidate commit SHA.
2. Include the evidence status for every check in the record.
3. When any check failed or is blocked, label the review as incomplete and list it.
4. Produce a review draft for the user. Keep artifact and publication state separate. Do not request network access or perform repository changes.
