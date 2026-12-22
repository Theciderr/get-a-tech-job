# Fieldwork local learning kit

This is original course material for a personal, private learning pilot. It contains synthetic inputs, not employer systems, learner data, model weights or accounts. It never submits applications. No installation is performed automatically. You may do the browser foundations and work through outputs on paper before installing tools.

1. Extract the entire ZIP into a new folder you own. The root should contain a folder named `learner-labs`. In File Explorer, open that root, click the address bar, type `powershell`, then press Enter. On macOS/Linux open the extracted root in your terminal. `pwd` (or PowerShell `Get-Location`) prints the current folder; `ls` (or `Get-ChildItem`) should show `learner-labs`. The command starts from this root unless a lesson says otherwise.
2. Most exercises need Python 3.9 or newer (check `python3 --version`; Windows `py -3 --version`, or `python --version` with a real Python 3 install). Substitute the working command throughout. If missing, choose the official installation documentation linked in the Study plan; a browser trace or manual worksheet is a valid first attempt but is not an executed lab. C/C++ modules explain their compiler requirements separately.
3. Try `python3 learner-labs/start/kit_count.py`. Expected: `packed=5 target=5 result=ready`. The programme reads two rows from the supplied CSV. Change only your own extracted copy of green's count from 3 to 2 and rerun; expect `packed=4 target=5 result=short`. Restore 3 when done.
4. Run `python3 -m unittest discover -s learner-labs/start -p test_first.py` to test equality, one short, and a rejected negative count. It checks functions, not your CSV edit. Write down which expectation the edit tested and how the data differs from the test fixture.
5. Pick your role folder in the app for its exact next command. Before sharing evidence, remove personal data and secrets. Do not expose a local server, use a real customer account, or run exercises in a work or production environment.

All data here is fictional. External reading is linked in the app and is governed by the publisher. There is no remote code execution, grading service or mandatory cloud signup. Opening a browser sample is not proof of a successful local run.

After a real project run, use the original blank templates in `learner-labs/career/`: work-sample.md, interview-rehearsal.md and real-posting-review.md. Do not type credentials, personal identifiers or private employer data into them.
