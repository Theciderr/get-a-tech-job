# Backend learner labs

Python 3.10+ standard library; no packages, external services or credentials. From this directory run python3 -B lab.py b11 (Windows: py -3 -B lab.py b11). Change the ID using the lesson command. The database is in memory for each command. Use python3 -B -m unittest -q here to run the working lab regressions, including a loopback-only HTTP request. Optional serve mode binds to 127.0.0.1; stop it with Ctrl+C and never expose it as a production service.

- b11/b12: request states and rejected stale writes.
- b21/b22: related rows and transaction boundaries.
- b31/b32: clean regression fixture and compatible migration.
- b41/b42: correlated spans and cache policy. Timings are synthetic, not performance claims.

For the first independent project, use build/README.md and implement build/starter.py. Its tests initially fail on purpose. The project starter is separate from the functioning lesson references in this folder.

