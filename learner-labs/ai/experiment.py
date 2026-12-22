"""Change-and-run practice, no installs or network. Edit a copy, not the original fixture."""
from collections import Counter
import json
import sys
from gates import classification, guarded_queue

def ai_trial(gate, part):
    if (gate,part)==(1,1):
        training=["status","fees","fees","fees"]
        held=["status","fees","status","status"]
        label=Counter(training).most_common(1)[0][0]
        return [label,classification(held,[label]*len(held),"fees")["correct"]]
    if (gate,part)==(1,2):
        held=["fees","fees","status","fees"]; prediction=["status"]*4
        d=classification(held,prediction,"fees")
        return [d["tp"],d["fp"],d["fn"],None if d["tp"]+d["fp"]==0 else d["tp"]/(d["tp"]+d["fp"])]
    if (gate,part)==(2,1):
        return guarded_queue({"queue":"fees","reason":"  ","score":.99})
    if (gate,part)==(2,2):
        candidate={"queue":"fees","reason":"Known example","score":.75}
        return [guarded_queue(candidate),guarded_queue(dict(candidate,score=.74))]
    if (gate,part)==(3,1):
        d=classification(["urgent","routine","urgent","urgent"],["urgent","urgent","urgent","urgent"],"urgent")
        return [d["tp"],d["fp"],d["fn"],d["correct"]]
    if (gate,part)==(3,2):
        return ["review" if misses else "eligible for further review" for misses in (1,0)]
    if (gate,part)==(4,1):
        cards=[("old","loan",False),("bright","classroom",True)]
        valid=[key for key,subject,current in cards if subject=="loan" and current]
        return valid[0] if len(valid)==1 else "review"
    if (gate,part)==(4,2):
        cards=[("current-a",True),("current-b",True)]
        return "supported" if sum(current for _,current in cards)==1 else "review: conflicting sources"
    if (gate,part)==(5,1):
        # Chronological feature availability: two-day delay in this trial.
        values=[20,22,21,19,20,23,24,21]; indexes=[5,6,7];delay=2
        return [values[i-delay] for i in indexes]
    if (gate,part)==(5,2):
        lag_available=[True,False,False,True,False]
        pending_labels=[None,None,None,None,None]
        return [sum(lag_available),len(lag_available),sum(x is not None for x in pending_labels)]
    raise ValueError("Use a gate from 1–5 and part 1 or 2.")

if __name__=="__main__":
    if len(sys.argv)!=3 or sys.argv[1] not in ("1","2","3","4","5") or sys.argv[2] not in ("1","2"):
        raise SystemExit("Usage: python3 learner-labs/ai/experiment.py <gate> <part>")
    print(json.dumps(ai_trial(int(sys.argv[1]),int(sys.argv[2]))))
