"""Backend learner lab. All records are fictional, storage is in memory."""
import argparse
from contextlib import closing
from http.server import BaseHTTPRequestHandler, HTTPServer
import json
import sqlite3

def database():
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript("""
        CREATE TABLE category(id TEXT PRIMARY KEY);
        CREATE TABLE shelf_item(
          id INTEGER PRIMARY KEY, title TEXT NOT NULL, category TEXT REFERENCES category(id),
          version INTEGER NOT NULL DEFAULT 1,
          CHECK(length(trim(title)) BETWEEN 1 AND 40)
        );
        CREATE TABLE change_note(
          id INTEGER PRIMARY KEY, item_id INTEGER NOT NULL REFERENCES shelf_item(id),
          note TEXT NOT NULL CHECK(length(trim(note)) > 0)
        );
        INSERT INTO category(id) VALUES ('craft'),('books');
    """)
    return db

def view_state(pending, status=None, rows=None):
    if pending:
        return "loading"
    if status != 200:
        return "failed"
    return "saved list" if rows else "empty"

def api(db, method, path, body=None):
    if path == "/items" and method == "GET":
        rows = db.execute("SELECT id,title,version FROM shelf_item ORDER BY id")
        return 200, {"items": [{"id":i,"title":t,"version":v} for i,t,v in rows]}
    if isinstance(body, dict):
        title = body.get("title")
        valid_title = isinstance(title, str) and 1 <= len(title.strip()) <= 40
    else:
        valid_title = False
        body = {}
    if path == "/items" and method == "POST":
        if not valid_title:
            return 422, {"error":"Enter a title of 1–40 characters."}
        with db:
            cur = db.execute("INSERT INTO shelf_item(title) VALUES (?)",(title.strip(),))
        return 201, {"id":cur.lastrowid,"title":title.strip(),"version":1}
    if method == "PATCH" and path.startswith("/items/") and path[7:].isascii() and path[7:].isdigit() and len(path[7:]) <= 9:
        i=int(path[7:])
        version=body.get("version")
        if not valid_title or type(version) is not int or not 1 <= version <= 1_000_000:
            return 422, {"error":"Enter a title and the item’s current version."}
        with db:
            cur=db.execute("UPDATE shelf_item SET title=?,version=version+1 WHERE id=? AND version=?",(title.strip(),i,version))
            if cur.rowcount == 1:
                return 200, {"id":i,"title":title.strip(),"version":version+1}
            row=db.execute("SELECT title,version FROM shelf_item WHERE id=?",(i,)).fetchone()
        return (409, {"error":"Reload the saved item before retrying.","current_version":row[1]}) if row else (404, {"error":"Item not found."})
    return 404, {"error":"Route not found."}

def server_for(db, port=8765):
    if type(port) is not int or not 0 <= port <= 65535:
        raise ValueError("Invalid local port")
    class Handler(BaseHTTPRequestHandler):
        def handle_route(self, method):
            body = None
            if method in ("POST","PATCH"):
                try:
                    length = int(self.headers["Content-Length"])
                    if not 1 <= length <= 4096:
                        raise ValueError
                    if self.headers.get_content_type() != "application/json":
                        raise ValueError
                    body = json.loads(self.rfile.read(length))
                except (TypeError, ValueError, UnicodeError):
                    return self.emit(400, {"error":"Use small, valid JSON."})
            self.emit(*api(db,method,self.path,body))
        def emit(self,status,payload):
            raw=json.dumps(payload,ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type","application/json; charset=utf-8")
            self.send_header("Content-Length",str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)
        def do_GET(self):
            self.handle_route("GET")
        def do_POST(self):
            self.handle_route("POST")
        def do_PATCH(self):
            self.handle_route("PATCH")
    return HTTPServer(("127.0.0.1",port),Handler)

def transfer(db,item,target,note):
    """One database boundary for update and audit note."""
    try:
        with db:
            row=db.execute("UPDATE shelf_item SET category=? WHERE id=?",(target,item))
            if row.rowcount != 1:
                raise ValueError("Unknown item")
            db.execute("INSERT INTO change_note(item_id,note) VALUES (?,?)",(item,note))
    except sqlite3.IntegrityError:
        return "rolled back"
    return "committed"

def sample_releases(db):
    """Additive compatibility drill: old value stays visible during backfill."""
    with db:
        db.execute("CREATE TABLE contact(id INTEGER PRIMARY KEY, display_name TEXT NOT NULL)")
        db.executemany("INSERT INTO contact VALUES (?,?)",[(1,"Mina"),(2,"Dev")])
        db.execute("ALTER TABLE contact ADD COLUMN public_name TEXT")
    old = list(db.execute("SELECT id,display_name FROM contact ORDER BY id"))
    with db:
        db.execute("UPDATE contact SET public_name=display_name WHERE public_name IS NULL")
    new = list(db.execute("SELECT id,public_name FROM contact ORDER BY id"))
    return old,new

def trace_requests(rows):
    """Join labelled synthetic spans by request ID; see the unpaired marker."""
    request_ids={key for key,layer,ms in rows if layer=="handler"}
    if len({(key,layer) for key,layer,_ in rows}) != len(rows):
        raise ValueError("Fixture requires unique request/layer pairs")
    spans={(key,layer):ms for key,layer,ms in rows}
    return [{"request":i,"handler_ms":spans[i,"handler"],"db_ms":spans.get((i,"db"))} for i in sorted(request_ids)]

def readonly_cache(data, record_id, now, ttl, cache):
    """Synthetic clock; TTL models a freshness tradeoff, not real performance."""
    if ttl < 0:
        raise ValueError("TTL must not be negative")
    row=cache.get(record_id)
    if row is not None and 0 <= now-row[0] < ttl:
        return row[1],"cached"
    value=data[record_id]
    cache[record_id]=(now,value)
    return value,"store"

def demo(lab):
    with closing(database()) as db:
        if lab=="b11":
            status,payload=api(db,"GET","/items")
            created=api(db,"POST","/items",{"title":"Brush"})
            final=api(db,"GET","/items")
            return {"pending":view_state(True),"empty":view_state(False,status,payload["items"]),"create":created,"saved":final}
        if lab=="b12":
            api(db,"POST","/items",{"title":"Brush"})
            ok=api(db,"PATCH","/items/1",{"title":"Blue brush","version":1})
            conflict=api(db,"PATCH","/items/1",{"title":"Stale draft","version":1})
            return {"updated":ok,"rejected":conflict,"persisted":api(db,"GET","/items")}
        if lab=="b21":
            api(db,"POST","/items",{"title":"Brush"})
            with db:
                db.execute("UPDATE shelf_item SET category='craft' WHERE id=1")
            try:
                with db:
                    db.execute("UPDATE shelf_item SET category='missing' WHERE id=1")
            except sqlite3.IntegrityError:
                rejected=True
            else:
                rejected=False
            return {"rejected_missing_parent":rejected,"saved":list(db.execute("SELECT title,category FROM shelf_item"))}
        if lab=="b22":
            api(db,"POST","/items",{"title":"Brush"})
            with db:
                db.execute("UPDATE shelf_item SET category='craft' WHERE id=1")
            failed=transfer(db,1,"books","")
            after_failure=list(db.execute("SELECT category FROM shelf_item"))
            success=transfer(db,1,"books","Item moved")
            return {"failed":failed,"after_failure":after_failure,"success":success,"saved":list(db.execute("SELECT category FROM shelf_item")),"notes":list(db.execute("SELECT note FROM change_note"))}
        if lab=="b31":
            api(db,"POST","/items",{"title":"Notebook"})
            response=api(db,"PATCH","/items/1",{"title":"   ","version":1})
            return {"rejection":response,"fresh_read":api(db,"GET","/items")}
        if lab=="b32":
            old,new=sample_releases(db)
            return {"old_reader":old,"new_reader":new,"same_values":old==new}
        if lab=="b41":
            return trace_requests([("R1","handler",10),("R1","db",4),("R2","handler",12),("R2","db",105),("R3","handler",8)])
        if lab=="b42":
            data={1:"Draft"}; cache={}
            first=readonly_cache(data,1,0,3,cache)
            data[1]="Revised"
            warm=readonly_cache(data,1,2,3,cache)
            expired=readonly_cache(data,1,3,3,cache)
            return {"initial":first,"within_ttl":warm,"at_expiry":expired}
    raise ValueError("Unknown lab")

LABS=("b11","b12","b21","b22","b31","b32","b41","b42")

def main():
    p=argparse.ArgumentParser(description="Run one Backend practice lab with local fictional data.")
    p.add_argument("lab",choices=(*LABS,"serve"))
    p.add_argument("--port",type=int,default=8765)
    args=p.parse_args()
    if args.lab=="serve":
        with closing(database()) as db, server_for(db,args.port) as s:
            print(f"Local lab: http://127.0.0.1:{s.server_port}/items",flush=True)
            try:
                s.serve_forever()
            except KeyboardInterrupt:
                pass
    else:
        print(json.dumps(demo(args.lab),ensure_ascii=False,indent=2))

if __name__=="__main__":
    main()

