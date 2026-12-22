"""Optional worked reference. Attempt starter.py before reading."""
def normalize(item):
    box=item.get("box")
    count=item.get("books")
    if not isinstance(box,str) or not box.strip() or type(count) is not int or not 1<=count<=30:
        return None
    return {"box_id":box.strip(),"units":count}

def process_batch(items):
    identities=set()
    writes=[];outcomes=[]
    for item in items:
        label=item.get("event_id")
        payload=normalize(item)
        event=label.strip() if isinstance(label,str) else ""
        if not event or payload is None:
            outcomes.append("rejected")
        elif event in identities:
            outcomes.append("duplicate")
        else:
            writes.append({"event_id":event,**payload})
            outcomes.append("accepted")
            identities.add(event)
    return {"outcomes":outcomes,"writes":writes}

