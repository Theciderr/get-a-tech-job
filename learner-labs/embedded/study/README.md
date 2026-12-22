# Embedded study assignments

These eight exercises prepare you for the C++17 room-monitor modules. Each is a small independent console program. Start with a new empty file for each assignment, except Unit 5 where you briefly diagnose a supplied, deliberately broken file. Use source examples only after attempting the task. You are free to use pseudocode first, but label it as a desk trace, not a program you ran.

## One setup, no board

Open `learner-labs/embedded/study` in a terminal. Verify `c++ --version` on macOS/Linux or `g++ --version` in Windows PowerShell after your compiler is installed. If you have Visual Studio Developer PowerShell with MSVC instead, you can manually compile and run the examples with `cl /std:c++17 /EHsc /W4 your-file.cpp /Fe:example.exe`; the supplied checker expects a GCC/Clang-style toolchain. The checker itself needs Python 3 but the exercises do not. No internet, network server, package install, sensor, real clock, driver, or board is used by these tasks. Reading source docs needs internet only if you did not save them beforehand.

Create one file such as `u01.cpp`. Begin with an include for iostream and an int main function. Write the smallest working program, test one ordinary case, and add the rejection or boundary cases. The study units on the site define exact console inputs/outputs and one test to design yourself.

Linux/macOS:

```sh
c++ -std=c++17 -Wall -Wextra -Wpedantic u01.cpp -o exercise
./exercise
python3 verify_study.py 1 --cases
python3 verify_study.py 1 u01.cpp
```

Windows PowerShell with GCC:

```powershell
g++ -std=c++17 -Wall -Wextra -Wpedantic .\u01.cpp -o .\exercise.exe
.\exercise.exe
python .\verify_study.py 1 --cases
python .\verify_study.py 1 .\u01.cpp
```

Use `CXX` to select one compiler executable. Change the number/file for each assignment. For the debug assignment, copy `u05_seed.cpp` to `u05.cpp`. The checker is intentionally red on the supplied seed’s boundary (4/5), though it compiles. Record the observed failure, make one fix in your copy and compare; do not overwrite the provided seed.

Successful executions in these small study exercises should exit 0, including a handled input that returns `invalid`. The checker’s **own** exit code 1 means a case differed, 2 means setup/compilation failed. Each match checks the complete stdout, including its final newline; don't print input prompts in checked programs. Warnings are evidence to review, not notifications to hide. The case browser lists its public expected outputs; passing the supplied examples does not grade whether you used the requested data structure, wrote an original test, or should be hired. The checker compiles and executes only the local learner file you choose; do not point it at unknown or untrusted sources.

## Keep this evidence

For each assignment retain your own source, run command, one expected output written before running, one observed output, a fix and rerun or justification for no fix, and at least one test beyond the help provided. Separate paper-only evidence from actual executions. For the final mini-project, record why the fixed capacity bounds retained values, why a synthetic 12 ms budget is not board performance, and what you would test on an authorized device before claiming hardware behavior. Keep all customer and real device records out of the fixture.
