# From zero: local C++17 foundations

Each numbered lesson asks you to type one new small program and then add your own case. No real sensor, GPIO, robot, network service or physical timing is used here. The fixture numbers are harmless fictional observations of room brightness or sample counts. A correct state label does not activate anything.

## Get one working command

If a compiler is available, open `learner-labs/embedded/foundation` in your terminal. Confirm with `c++ --version`, or on Windows PowerShell with a GCC installation in PATH use `g++ --version`. If you only have a browser, do the trace first and label it **paper exercise, not run**. LearnCpp lesson 0.7 covers several common tools; use only one already available or set up voluntarily. Having a compiler is separate from downloading this kit.

On systems with GCC or Clang:

```sh
c++ -std=c++17 -Wall -Wextra -Wpedantic z01.cpp -o exercise
./exercise
python3 check_foundations.py 1 --cases
python3 check_foundations.py 1 z01.cpp
```

Windows PowerShell with GCC:

```powershell
g++ -std=c++17 -Wall -Wextra -Wpedantic .\z01.cpp -o .\exercise.exe
.\exercise.exe
python .\check_foundations.py 1 --cases
python .\check_foundations.py 1 .\z01.cpp
```

The optional case checker is Python 3 standard library and invokes your local C++ compiler. Use `CXX` for a different GCC-style executable. Visual Studio Developer PowerShell can instead compile manually with `cl /std:c++17 /EHsc /W4 z01.cpp /Fe:exercise.exe`; use manual fixtures unless a GCC-style compiler is available to the checker. Run only code that you wrote or trust.

## What to keep

The matching site activity specifies the console contract. For checked submissions print only the required output plus newline; no prompts. Invalid input handled by your own console application is a valid test result and should exit 0. The **checker** exits 0 for matching public outputs, 1 for a difference, and 2 for compile/setup failure. An exact comparison is neither a character judgment nor a grade about your programming style; your study evidence should include one independently designed example plus an explanation of the implementation. No solution programs are shipped here, so don't confuse a read-through or copied example with your own run.

Each numbered activity is followed by the beginner-to-intermediate study exercises and the fuller worked monitor. You can note prior competency honestly if you can reproduce its independent checkpoint, not by merely opening a chapter or typing a reassuring word. Work is private until you deliberately choose a sanitized artifact to share.

### A second program from blank

After each first build, the lesson assigns one independently written transfer program `t01.cpp` through `t06.cpp`. These tasks use different fictional inputs and interfaces. They are not copy-the-answer extensions of the primary source examples. Use a new local file and predict outcomes before looking at the public comparisons:

```sh
python3 check_foundations.py 4 --transfer --cases
python3 check_foundations.py 4 t04.cpp --transfer
```

Substitute the unit/file you are doing. Save one novel case that the checker did not give you. To allow time for practice, each foundation has a reading/source-exercise block, a first build, and a second transfer build. Use the range as a planning estimate for preinstalled tools, not a deadline. Keep manual office/board setup time separate, and label work as a desk trace unless you ran a program.
