# Inbox reconciliation

Compare two small, normalized support-ticket exports before switching inboxes. No installation, credentials, build step, external scripts or network calls are required to compare files.

Open `index.html` beside `compare.js`. Choose **Try the four-ticket example**. The two exports have equal row counts. M01 appears twice in the new inbox, M02 is missing and the next reply on M04 has moved from staff to the customer. Use `expected.csv` and `actual.csv` to see a clean comparison. Use `demo.csv` as the second file to reproduce the example.

## Input

Use UTF-8 comma-separated files with a header and six nonempty fields. The web version accepts up to 2 MB and 10,000 tickets per file. Use fictional or de-identified cases. Only compare exports for the same set of tickets at the same cutoff time.

| Field | Example | Mapping |
|---|---|---|
| id | M01 | Stable original ID, including any leading zeroes |
| customer | River | An alias used consistently across exports |
| channel | whatsapp | Where the conversation began |
| team | warehouse | Who owns follow-up |
| next | staff | Who owes the next reply, or none |
| state | open | The agreed business state |

Column and row order can change. Surrounding whitespace is trimmed, and case matters. Map equivalents such as "waiting on customer" to the same label first. The browser flags duplicates in both files and skips ambiguous comparisons. A match cannot confirm that private notes stayed private or callbacks were made.

## Command line

From this directory run `python3 check_cases.py` to check `expected.csv` against `actual.csv`. Python 3.9 or newer is recommended. The standard-library script exits with status 0 for a match and exits early for duplicate IDs or invalid inputs. Run `node test.cjs` with Node 18 or later to check the browser comparison logic against the included fixtures.
