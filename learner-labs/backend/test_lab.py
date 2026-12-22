import json
import sqlite3
import threading
import unittest
from contextlib import closing
from urllib.request import Request, urlopen

from lab import LABS, api, database, demo, readonly_cache, sample_releases, server_for, trace_requests, transfer, view_state

class BackendExercises(unittest.TestCase):
    def test_all_demos(self):
        self.assertEqual(len(LABS),8)
        self.assertTrue(all(demo(x) is not None for x in LABS))
    def test_read_ui_and_write_conflict(self):
        with closing(database()) as d:
            self.assertEqual(view_state(True), "loading")
            status, result = api(d,"GET","/items")
            self.assertEqual(view_state(False,status,result["items"]), "empty")
            self.assertEqual(api(d,"POST","/items",{"title":"Lamp"})[0],201)
            self.assertEqual(api(d,"PATCH","/items/1",{"title":"Light","version":True})[0],422)
            self.assertEqual(api(d,"PATCH","/items/1",{"title":"Light","version":1})[0],200)
            self.assertEqual(api(d,"PATCH","/items/1",{"title":"Old","version":1})[0],409)
            self.assertEqual(api(d,"GET","/items")[1]["items"],[{"id":1,"title":"Light","version":2}])
    def test_constraints_and_rollback(self):
        self.assertEqual(demo("b21"),{"rejected_missing_parent":True,"saved":[("Brush","craft")]})
        with closing(database()) as d:
            api(d,"POST","/items",{"title":"Lamp"})
            self.assertEqual(transfer(d,1,"books",""),"rolled back")
            self.assertEqual(d.execute("SELECT category FROM shelf_item").fetchone(),(None,))
            self.assertEqual(d.execute("SELECT COUNT(*) FROM change_note").fetchone(),(0,))
            self.assertEqual(transfer(d,1,"books","reason"),"committed")
            self.assertEqual(d.execute("SELECT category FROM shelf_item").fetchone(),("books",))
    def test_fresh_seed_and_release(self):
        self.assertEqual(demo("b31")["rejection"][0],422)
        self.assertEqual(demo("b31")["fresh_read"][1]["items"][0]["title"],"Notebook")
        with closing(database()) as d:
            self.assertEqual(sample_releases(d),([(1,"Mina"),(2,"Dev")],[(1,"Mina"),(2,"Dev")]))
    def test_explicit_missing_span_and_cache_boundary(self):
        self.assertEqual(trace_requests([("G","handler",1)]),[{"request":"G","handler_ms":1,"db_ms":None}])
        with self.assertRaises(ValueError):
            trace_requests([("G","handler",1),("G","handler",2)])
        cache={};data={1:"A"}
        self.assertEqual(readonly_cache(data,1,10,2,cache),("A","store"))
        data[1]="B"
        self.assertEqual(readonly_cache(data,1,11,2,cache),("A","cached"))
        self.assertEqual(readonly_cache(data,1,12,2,cache),("B","store"))
    def test_http_through_loopback(self):
        with closing(database()) as d, server_for(d,0) as server:
            def read():
                try:
                    with urlopen(Request(f"http://127.0.0.1:{server.server_port}/items",
                                         data=b'{"title":"Fictional"}',headers={"Content-Type":"application/json"}),timeout=4) as r:
                        got.append((r.status,json.loads(r.read())))
                except Exception as e:
                    got.append(e)
            server.timeout=4
            got=[]; worker=threading.Thread(target=read)
            worker.start();server.handle_request();worker.join(5)
            self.assertEqual(got,[(201,{"id":1,"title":"Fictional","version":1})])

if __name__=="__main__":
    unittest.main()

