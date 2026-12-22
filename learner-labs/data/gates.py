"""Deterministic Data Engineering fixtures. Python 3.9+, stdlib/sqlite3 only."""
import json
import sqlite3
import sys

def db():
    return sqlite3.connect(":memory:")

def gate1():
    with db() as c:
        c.executescript("CREATE TABLE buyer (id TEXT PRIMARY KEY, name TEXT); CREATE TABLE orders (id INTEGER PRIMARY KEY, buyer_id TEXT, event_day TEXT, amount INTEGER);")
        c.executemany("INSERT INTO buyer VALUES (?,?)", [("A","Blue"),("B","Gold")])
        c.executemany("INSERT INTO orders VALUES (?,?,?,?)",
                      [(11,"A","2026-01-04",11),(12,"A","2026-01-04",7),(15,"A","2026-01-05",4),(14,"X","2026-01-05",6)])
        result = c.execute("""SELECT o.id,b.name, SUM(o.amount) OVER (
            PARTITION BY o.buyer_id ORDER BY o.event_day,o.id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
          ) AS running FROM orders o LEFT JOIN buyer b ON o.buyer_id = b.id ORDER BY o.id""").fetchall()
        return {"rows": [list(r) for r in result], "retained_order_count": len(result)}

def gate2():
    rows = [("a",4),("b",9),("a",4),("c",None),("a",8)]
    with db() as c:
        c.execute("CREATE TABLE clean (key TEXT PRIMARY KEY, amount INTEGER NOT NULL)")
        def ingest(fixture):
            outcomes = {"new":0, "duplicate":0, "invalid":0, "conflict":0}
            for key, amount in fixture:
                if type(amount) is not int or amount < 0:
                    outcomes["invalid"] += 1
                    continue
                old = c.execute("SELECT amount FROM clean WHERE key=?",(key,)).fetchone()
                if old is None:
                    c.execute("INSERT INTO clean VALUES (?,?)",(key,amount))
                    outcomes["new"] += 1
                else:
                    outcomes["duplicate" if old[0] == amount else "conflict"] += 1
            return outcomes
        first,rerun = ingest(rows),ingest(rows)
        return {"first":first,"repeat":rerun,"accepted":[list(r) for r in c.execute("SELECT * FROM clean ORDER BY key")]}

def gate3():
    with db() as c:
        c.executescript("CREATE TABLE expenses (id TEXT PRIMARY KEY, category TEXT, amount INTEGER);")
        c.executemany("INSERT INTO expenses VALUES (?,?,?)", [("a","tools",19),("b",None,8),("c","travel",4),("d","tools",-3)])
        valid = c.execute("SELECT SUM(amount) FROM expenses WHERE amount >= 0").fetchone()[0]
        rejected = c.execute("SELECT COUNT(*) FROM expenses WHERE amount < 0").fetchone()[0]
        curated = c.execute("""SELECT COALESCE(category,'unknown') cat,SUM(amount) total
                  FROM expenses WHERE amount >= 0 GROUP BY cat ORDER BY cat""").fetchall()
        return {"curated":[list(r) for r in curated], "valid_source_sum":valid,
                "curated_sum":sum(r[1] for r in curated), "rejected":rejected}

def gate4():
    with db() as c:
        c.executescript("CREATE TABLE fact (business_day TEXT PRIMARY KEY, total INTEGER);")
        c.executemany("INSERT INTO fact VALUES (?,?)", [("2026-01-01",7),("2026-01-03",12)])
        def latest(): return c.execute("SELECT max(business_day) FROM fact").fetchone()[0]
        before = latest()
        for _ in range(2):
            c.execute("""INSERT INTO fact VALUES (?,?) 
                         ON CONFLICT(business_day) DO UPDATE SET total=excluded.total""",
                      ("2026-01-02",11))
        return {"max_date_before":before,"after":[list(r) for r in c.execute("SELECT * FROM fact ORDER BY business_day")],
                "rows":c.execute("SELECT COUNT(*) FROM fact").fetchone()[0]}

def gate5():
    all_rows = [("day1",5),("day1",7),("day2",8),("day2",9),("day3",18),("day3",3)]
    def aggregate(rows):
        result = {}
        for day,value in rows:
            result[day] = result.get(day,0) + value
        return result
    full = aggregate(all_rows)
    history, new = all_rows[:-2],all_rows[-2:]
    incremental = aggregate(history)
    incremental.update(aggregate(new))
    reads = {"full_reads":len(all_rows),"incremental_steady_reads":len(new),"initial_history_reads":len(history)}
    correction = all_rows[:-2]+[("day2",3),("day3",18),("day3",3)]
    naive = aggregate(history)
    naive.update(aggregate(r for r in correction if r[0]=="day3"))
    return {"full":full,"incremental":incremental,"reads":reads,
            "late_expected_day2":aggregate(correction)["day2"], "naive_day2":naive["day2"]}

GATES = {i: f for i, f in enumerate([gate1, gate2, gate3, gate4, gate5], 1)}
if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in ("1","2","3","4","5"):
        raise SystemExit("Usage: python3 learner-labs/data/gates.py [1–5]")
    print(json.dumps(GATES[int(sys.argv[1])](), indent=2))
