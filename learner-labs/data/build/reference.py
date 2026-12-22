"""Optional reference; attempt the starter and tests before comparing."""

def ingest(facts, rows):
    result=dict(facts)
    counts={key:0 for key in ("new","duplicate","invalid","conflict")}
    for key,amount in rows:
        if not isinstance(key,str) or not key.strip() or type(amount) is not int or amount<0:
            counts["invalid"]+=1
        elif key not in result:
            result[key]=amount
            counts["new"]+=1
        else:
            counts["duplicate" if result[key]==amount else "conflict"]+=1
    return result,counts
