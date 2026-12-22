#include "spec.hpp"

namespace status_lab {

Outcome offer(State& state, std::uint64_t at_ms, int c10, unsigned cost_ms) {
    if (c10 < -400 || c10 > 850 || cost_ms > 3000 ||
        (state.event_time && at_ms < *state.event_time)) {
        return Outcome::rejected;
    }
    state.event_time = at_ms;
    if (cost_ms > 12) {
        state.fault = true;
        return Outcome::late;
    }
    state.last_good = Sample{at_ms, c10};
    if (c10 >= 300) state.high = true;
    else if (c10 <= 280) state.high = false;
    state.fault = false;
    return Outcome::kept;
}

Display show(const State& state, std::uint64_t at_ms) {
    if (!state.last_good) return Display::missing;
    if (state.fault || (state.event_time && at_ms < *state.event_time) ||
        at_ms < state.last_good->at_ms || at_ms - state.last_good->at_ms >= 2500) {
        return Display::unknown;
    }
    return state.high ? Display::high : Display::normal;
}

} // namespace status_lab
