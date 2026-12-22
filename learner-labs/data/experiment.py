"""Original mutable SQLite practice trials. Copy before changing inputs."""
import json
import sys
from gates import db

def trial(g,p):
    with db() as c:
        if g==1:
            c.executescript("CREATE TABLE orders(id INTEGER,owner TEXT,amount INTEGER);CREATE TABLE dimension(owner TEXT PRIMARY KEY);INSERT INTO dimension VALUES('A');")
            c.executemany("INSERT INTO orders VALUES (?,?,?)",[(9,"A",3),(2,"A",4),(1,"B",8)])
            sql="SELECT id,d.owner FROM orders o LEFT JOIN dimension d ON d.owner=o.owner ORDER BY id"
            if p==2:
                sql="SELECT id,SUM(amount) OVER(PARTITION BY owner ORDER BY id ROWS UNBOUNDED PRECEDING) FROM orders ORDER BY id"
            return c.execute(sql).fetchall()
        if g==2:
            c.executescript("CREATE TABLE facts(id TEXT PRIMARY KEY,amount INTEGER);INSERT INTO facts VALUES('x',2);")
            sequence=[("x",2),("x",3),("z",-1),("y",5)] if p==1 else [("x",2),("y",7)]
            verdict=[]
            for key,amount in sequence:
                if amount<0:verdict.append("invalid");continue
                previous=c.execute("SELECT amount FROM facts WHERE id=?",(key,)).fetchone()
                if previous:
                    verdict.append("duplicate" if previous[0]==amount else "conflict")
                else:
                    c.execute("INSERT INTO facts VALUES(?,?)",(key,amount));verdict.append("new")
            return [verdict,c.execute("SELECT * FROM facts ORDER BY id").fetchall()]
        if g==3:
            c.execute("CREATE TABLE source(category TEXT,amount INTEGER)")
            if p==1:
                c.executemany("INSERT INTO source VALUES(?,?)",[("tools",2),(None,5),("travel",-1),("tools",7)])
                return c.execute("SELECT COALESCE(category,'unknown'),SUM(amount) FROM source WHERE amount>=0 GROUP BY 1 ORDER BY 1").fetchall()
            else:
                correct={"x":3,"y":7};incorrect={"x":7,"y":3}
                return [sum(correct.values())==sum(incorrect.values()),correct==incorrect]
        if g==4:
            c.execute("CREATE TABLE facts(day INTEGER PRIMARY KEY,amount INTEGER)")
            if p==1:
                present=[5,7,8];expected=range(5,9)
                return [max(present),[d for d in expected if d not in present]]
            c.executemany("INSERT INTO facts VALUES(?,?)",[(1,7),(2,11),(3,12)])
            c.execute("UPDATE facts SET amount=? WHERE day=?",(12,2))
            return c.execute("SELECT * FROM facts ORDER BY day").fetchall()
        if g==5 and p==1:
            refreshes=3; full_each=50; startup=45; steady_each=8
            return [refreshes*full_each,startup+refreshes*steady_each]
        if g==5 and p==2:
            baseline={1:12,2:20,3:21}; late=[(1,2),(2,1)]
            for day,delta in late:
                baseline[day]+=delta
            return list(sorted(baseline.items()))
    raise ValueError("Use a gate from 1–5 and part 1 or 2.")

if __name__=="__main__":
    if len(sys.argv)!=3 or sys.argv[1] not in ("1","2","3","4","5") or sys.argv[2] not in ("1","2"):
        raise SystemExit("Usage: python3 learner-labs/data/experiment.py <gate> <part>")
    print(json.dumps(trial(int(sys.argv[1]),int(sys.argv[2]))))
