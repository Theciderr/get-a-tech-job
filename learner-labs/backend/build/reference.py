"""Optional worked reference. Attempt starter.py on your own before opening."""
STATES={"queued":"ready","ready":"closed"}

def transition(record, desired, expected_version):
    if not isinstance(desired,str) or desired not in {"queued","ready","closed"} or type(expected_version) is not int:
        return 422,dict(record)
    if expected_version!=record["version"] or STATES.get(record["state"])!=desired:
        return 409,dict(record)
    return 200,{**record,"state":desired,"version":record["version"]+1}

def view_message(status, record):
    return {
        200:f"Saved: {record['state']}.",
        409:"Reload the saved request; no change was made.",
        422:"Choose a valid state and version."
    }[status]

