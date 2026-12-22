#include "monitor.hpp"

#include <fstream>
#include <iostream>
#include <string>

namespace {
void remove_cr(std::string& line) {
    if (!line.empty() && line.back() == '\r') line.pop_back();
}
}

int main(int argc, char** argv) {
    if (argc != 2) {
        std::cerr << "usage: monitor path-to-fixture.csv\n";
        return 2;
    }
    std::ifstream input(argv[1]);
    if (!input) {
        std::cerr << "could not open fixture\n";
        return 2;
    }

    std::string line;
    if (!std::getline(input, line)) {
        std::cerr << "fixture must start with a CSV header\n";
        return 2;
    }
    remove_cr(line);
    if (line != room::header) {
        std::cerr << "fixture header does not match the documented columns\n";
        return 2;
    }

    room::Monitor monitor;
    std::cout << "row,at_ms,event,outcome,quality,last_c10,age_ms,cost_ms,indicator\n";
    std::size_t row = 0;
    while (std::getline(input, line)) {
        remove_cr(line);
        ++row;
        monitor.record(row, line, std::cout);
    }
    if (input.bad()) {
        std::cerr << "input read failed after row " << row << '\n';
        return 2;
    }

    monitor.summary(std::cout);
    return monitor.rejected() ? 1 : 0;
}
