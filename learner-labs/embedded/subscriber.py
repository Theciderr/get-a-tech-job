"""A read-only status display for the fictional monitor's CSV transcript."""
import csv
import sys
from pathlib import Path

HEADER = ["row", "at_ms", "event", "outcome", "quality", "last_c10",
          "age_ms", "cost_ms", "indicator"]


def interpret(fields):
    sequence, timestamp, event, outcome, quality, c10, age, cost, indicator = fields
    if not sequence.isdecimal() or int(sequence) <= 0:
        raise ValueError("bad record sequence")
    if quality == "unchanged" and event == "invalid" and indicator == "unchanged":
        return sequence, "ignored", "NA"
    if quality in {"missing", "stale"} and indicator == "unavailable":
        return sequence, "unknown", "NA"
    if quality == "fresh" and indicator in {"normal", "high"}:
        value = int(c10)
        if not -400 <= value <= 850:
            raise ValueError("reading outside display range")
        return sequence, indicator, str(value)
    raise ValueError("inconsistent monitor state")


def consume(path):
    with Path(path).open(encoding="utf-8", newline="") as stream:
        rows = csv.reader(stream, strict=True)
        if next(rows, None) != HEADER:
            raise ValueError("wrong monitor transcript header")
        result = []
        summary = False
        for fields in rows:
            if summary:
                raise ValueError("unexpected data after the monitor summary")
            if len(fields) == 1 and fields[0].startswith("summary accepted="):
                summary = True
                continue
            if len(fields) != len(HEADER):
                raise ValueError("wrong number of transcript fields")
            result.append(interpret(fields))
        if not summary:
            raise ValueError("missing monitor summary")
    return result


def main(argv):
    if len(argv) != 2:
        print("usage: python3 subscriber.py monitor-output.csv", file=sys.stderr)
        return 2
    try:
        status = consume(argv[1])
    except (OSError, UnicodeError, csv.Error, ValueError) as error:
        print(f"could not read monitor transcript: {error}", file=sys.stderr)
        return 2
    print("row,display,c10")
    for row in status:
        print(",".join(row))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
