#ifndef FIELDWORK_EMBEDDED_MONITOR_HPP
#define FIELDWORK_EMBEDDED_MONITOR_HPP

#include <array>
#include <cstdint>
#include <iosfwd>
#include <optional>
#include <string_view>

namespace room {

inline constexpr int min_c10 = -400;
inline constexpr int max_c10 = 850;
inline constexpr std::uint64_t max_ms = 86'400'000;
inline constexpr std::uint64_t stale_after_ms = 2'500;
inline constexpr int high_on_c10 = 300;
inline constexpr int high_off_c10 = 280;
inline constexpr unsigned budget_ms = 12;
inline constexpr std::string_view header =
    "at_ms,kind,temp_c10,read_ms,process_ms,publish_ms";

enum class Kind { sample, timeout, tick };

struct Event {
    std::uint64_t at;
    Kind kind;
    std::optional<int> temp;
    unsigned read;
    unsigned process;
    unsigned publish;
};

struct Decode {
    std::optional<Event> event;
    std::string_view error;  // Always a static diagnostic, never a field view.
};

Decode parse(std::string_view line);

struct Observation {
    std::uint64_t at;
    int c10;
};

class Monitor {
public:
    void record(std::size_t row, std::string_view line, std::ostream& out);
    void summary(std::ostream& out) const;
    std::size_t rejected() const { return rejected_; }

private:
    static constexpr std::size_t retained = 3;
    std::array<std::size_t, retained> history_{};
    std::size_t used_ = 0;
    std::size_t oldest_ = 0;
    std::size_t dropped_ = 0;
    std::size_t accepted_ = 0;
    std::size_t timed_out_ = 0;
    std::size_t missed_ = 0;
    std::size_t rejected_ = 0;
    std::size_t ticks_ = 0;
    std::optional<std::uint64_t> now_;
    std::optional<Observation> last_;
    bool had_fault_ = false;
    bool high_ = false;

    void remember(std::size_t row);
    void reject(std::size_t row, std::string_view reason, std::ostream& out);
    void emit(std::size_t row, const Event& event, std::string_view outcome,
              unsigned cost, std::ostream& out) const;
};

} // namespace room
#endif
