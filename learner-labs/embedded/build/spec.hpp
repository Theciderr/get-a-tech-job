#ifndef FIELDWORK_EMBEDDED_BUILD_SPEC_HPP
#define FIELDWORK_EMBEDDED_BUILD_SPEC_HPP

#include <cstdint>
#include <optional>

namespace status_lab {

struct Sample {
    std::uint64_t at_ms;
    int c10;
};

struct State {
    std::optional<std::uint64_t> event_time;
    std::optional<Sample> last_good;
    bool high = false;
    bool fault = false;
};

enum class Outcome { rejected, late, kept };
enum class Display { missing, unknown, normal, high };

Outcome offer(State& state, std::uint64_t at_ms, int c10, unsigned cost_ms);
Display show(const State& state, std::uint64_t at_ms);

// Supplied transport model: no measurement arrives on a timeout.
inline void timeout(State& state, std::uint64_t at_ms) {
    if (state.event_time && at_ms < *state.event_time) return;
    state.event_time = at_ms;
    state.fault = true;
}

} // namespace status_lab

#endif
