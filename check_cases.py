import csv
import sys

COLUMNS = ("id", "customer", "channel", "team", "next", "state")

def read_cases(path):
    cases = {}
    with open(path, encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if sorted(reader.fieldnames or []) != sorted(COLUMNS):
            raise ValueError(f"{path} has different columns")
        for line, row in enumerate(reader, 2):
            if None in row or any(not (row[c] or "").strip() for c in COLUMNS):
                raise ValueError(f"{path} has an incomplete row at {line}")
            key = row["id"].strip()
            if key in cases:
                raise ValueError(f"{path} repeats case {key}")
            cases[key] = {c: row[c].strip() for c in COLUMNS}
    return cases

def compare(expected, actual):
    if not expected:
        raise ValueError("The reference file has no cases")
    errors = []
    for key in sorted(expected.keys() | actual.keys()):
        if key not in actual:
            errors.append(f"{key} missing")
        elif key not in expected:
            errors.append(f"{key} unexpected")
        else:
            for field in COLUMNS[1:]:
                if expected[key][field] != actual[key][field]:
                    errors.append(f"{key} changed {field}")
    return errors

if __name__ == "__main__":
    try:
        reference = read_cases("expected.csv")
        issues = compare(reference, read_cases("actual.csv"))
    except (ValueError, OSError, csv.Error) as exc:
        sys.exit(str(exc))
    if issues:
        sys.exit("\n".join(issues))
    print(f"{len(reference)} matching cases")
