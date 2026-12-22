#include "spec.hpp"

#include <iostream>

using namespace status_lab;

int main() {
    unsigned failures = 0;
    unsigned total = 0;
    const auto check = [&](bool ok, const char* label) {
        ++total;
        if (!ok) ++failures;
        std::cout << (ok ? "PASS " : "FAIL ") << label << '\n';
    };
    {
        State s;
        check(show(s, 0) == Display::missing, "before any good sample: missing");
        check(offer(s, 100, 300, 12) == Outcome::kept &&
                  show(s, 100) == Display::high,
              "both high temperature equality and cost equality admit a sample");
        check(offer(s, 100, 289, 5) == Outcome::kept &&
                  show(s, 100) == Display::high,
              "equal event timestamp retains file order; inside band retains high");
        check(offer(s, 102, 280, 5) == Outcome::kept &&
                  show(s, 102) == Display::normal,
              "clear high at the inclusive lower edge");
        check(show(s, 2601) == Display::normal && show(s, 2602) == Display::unknown,
              "2499 ms fresh, exactly 2500 ms unknown");
    }
    {
        State s;
        const auto baseline = offer(s, 100, 0, 0);
        timeout(s, 200);
        check(baseline == Outcome::kept && show(s, 200) == Display::unknown &&
                  s.last_good && s.last_good->c10 == 0 && s.last_good->at_ms == 100,
              "zero is a valid prior reading; timeout does not replace it");
        check(offer(s, 199, 302, 2) == Outcome::rejected &&
                  s.last_good && s.last_good->c10 == 0 && s.event_time == 200,
              "reordered input does not mutate clock, sample or status");
        check(offer(s, 250, 301, 13) == Outcome::late &&
                  s.event_time == 250 && s.last_good && s.last_good->at_ms == 100 &&
                  show(s, 251) == Display::unknown,
              "13 ms late advances event clock, but cannot publish fresh value");
        check(offer(s, 260, 850, 1) == Outcome::kept && show(s, 260) == Display::high,
              "valid sample at upper range clears the fault");
        check(offer(s, 900, 851, 1) == Outcome::rejected &&
                  s.event_time == 260 && show(s, 259) == Display::unknown,
              "range rejection does not change state; impossible earlier query is unknown");
        check(offer(s, 261, -400, 1) == Outcome::kept && show(s, 261) == Display::normal,
              "inclusive lowest reading is valid after the malformed later row");
        check(offer(s, 1000, 310, 3001) == Outcome::rejected &&
                  s.event_time == 261 && show(s, 261) == Display::normal,
              "nonsensical cost is rejected, not confused with a well-formed miss");
    }

    std::cout << total - failures << '/' << total << " scenarios pass\n";
    return failures ? 1 : 0;
}
