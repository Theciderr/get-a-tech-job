"""First program: a local, fictional packing check. No files or network are changed."""
from pathlib import Path
import csv

def check(sizes, target):
    if not isinstance(target, int) or target < 1:
        raise ValueError("target must be a positive whole number")
    if any(not isinstance(n, int) or n < 0 for n in sizes):
        raise ValueError("counts must be nonnegative whole numbers")
    total = sum(sizes)
    return f"packed={total} target={target} result={'ready' if total >= target else 'short'}"

def read_counts(path):
    with Path(path).open(encoding="utf-8", newline="") as rows:
        return [int(row["count"]) for row in csv.DictReader(rows)]

if __name__ == "__main__":
    print(check(read_counts(Path(__file__).with_name("counts.csv")), 5))
