/* Deliberately incomplete teaching example, not part of the room monitor. */
#include <iostream>

int main() {
    int c10 = 0;
    if (!(std::cin >> c10)) {
        std::cout << "invalid\n";
        return 0;
    }
    const bool show_high = c10 > 300; // Intentionally wrong at the inclusive edge.
    std::cout << (show_high ? "high\n" : "normal\n");
}
