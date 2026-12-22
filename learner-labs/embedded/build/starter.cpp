#include "spec.hpp"

namespace status_lab {

Outcome offer(State& state, std::uint64_t at_ms, int c10, unsigned cost_ms) {
    // TODO: Apply the validation, clock, budget, latch and recovery rules.
    // The casts keep a warning-clean starter; remove them as you use each input.
    (void)state;
    (void)at_ms;
    (void)c10;
    (void)cost_ms;
    return Outcome::rejected;
}

Display show(const State& state, std::uint64_t at_ms) {
    // TODO: Use last good value, scoped monotonic time, fault and freshness.
    (void)state;
    (void)at_ms;
    return Display::missing;
}

} // namespace status_lab
