#include "monitor.hpp"

#include <charconv>
#include <ostream>

namespace room {
namespace {

template <class T>
bool integer(std::string_view field, T& value) {
    if (field.empty()) return false;
    const auto result = std::from_chars(field.data(), field.data() + field.size(), value);
    return result.ec == std::errc{} && result.ptr == field.data() + field.size();
}

std::string_view name(Kind kind) {
    switch (kind) {
    case Kind::sample: return "sample";
    case Kind::timeout: return "timeout";
    case Kind::tick: return "tick";
    }
    return "unknown";
}

} // namespace

Decode parse(std::string_view line) {
    std::array<std::string_view, 6> fields{};
    for (std::size_t i = 0; i < fields.size(); ++i) {
        const auto comma = line.find(',');
        if (i + 1 == fields.size()) {
            if (comma != std::string_view::npos) return {std::nullopt, "field-count"};
            fields[i] = line;
        } else {
            if (comma == std::string_view::npos) return {std::nullopt, "field-count"};
            fields[i] = line.substr(0, comma);
            line.remove_prefix(comma + 1);
        }
    }

    Event event{};
    if (!integer(fields[0], event.at) || event.at > max_ms) {
        return {std::nullopt, "timestamp-format-or-range"};
    }

    if (fields[1] == "sample") event.kind = Kind::sample;
    else if (fields[1] == "timeout") event.kind = Kind::timeout;
    else if (fields[1] == "tick") event.kind = Kind::tick;
    else return {std::nullopt, "unknown-kind"};

    if (event.kind == Kind::sample) {
        int value{};
        if (!integer(fields[2], value) || value < min_c10 || value > max_c10) {
            return {std::nullopt, "temperature-format-or-range"};
        }
        event.temp = value;
    } else if (fields[2] != "NA") {
        return {std::nullopt, "non-sample-must-use-NA"};
    }

    if (!integer(fields[3], event.read) || !integer(fields[4], event.process) ||
        !integer(fields[5], event.publish) || event.read > 1000 ||
        event.process > 1000 || event.publish > 1000) {
        return {std::nullopt, "cost-format-or-range"};
    }
    if (event.kind != Kind::sample && (event.read || event.process || event.publish)) {
        return {std::nullopt, "non-sample-cost-must-be-zero"};
    }

    return {event, {}};
}

void Monitor::remember(std::size_t row) {
    if (used_ < retained) {
        history_[(oldest_ + used_) % retained] = row;
        ++used_;
        return;
    }
    history_[oldest_] = row;
    oldest_ = (oldest_ + 1) % retained;
    ++dropped_;
}

void Monitor::reject(std::size_t row, std::string_view reason, std::ostream& out) {
    ++rejected_;
    out << row << ",NA,invalid," << reason << ",unchanged,";
    if (last_) out << last_->c10;
    else out << "NA";
    out << ",NA,NA,unchanged\n";
}

void Monitor::emit(std::size_t row, const Event& event, std::string_view outcome,
                   unsigned cost, std::ostream& out) const {
    const auto age = last_ ? event.at - last_->at : 0;
    const bool fresh = last_ && !had_fault_ && age < stale_after_ms;
    const auto quality = !last_ ? "missing" : fresh ? "fresh" : "stale";
    const auto indicator = fresh ? (high_ ? "high" : "normal") : "unavailable";
    out << row << ',' << event.at << ',' << name(event.kind) << ',' << outcome
        << ',' << quality << ',';
    if (last_) out << last_->c10 << ',' << age;
    else out << "NA,NA";
    out << ',' << cost << ',' << indicator << '\n';
}

void Monitor::record(std::size_t row, std::string_view line, std::ostream& out) {
    const Decode got = parse(line);
    if (!got.event) {
        reject(row, got.error, out);
        return;
    }
    const Event& event = *got.event;
    if (now_ && event.at < *now_) {
        reject(row, "clock-regression", out);
        return;
    }
    now_ = event.at;

    if (event.kind == Kind::tick) {
        ++ticks_;
        emit(row, event, "tick", 0, out);
        return;
    }
    if (event.kind == Kind::timeout) {
        ++timed_out_;
        had_fault_ = true;
        emit(row, event, "sensor-timeout", 0, out);
        return;
    }

    // Inputs were individually bounded, so this sum is at most 3000 ms.
    const unsigned cost = event.read + event.process + event.publish;
    if (cost > budget_ms) {
        ++missed_;
        had_fault_ = true;
        emit(row, event, "deadline-miss", cost, out);
        return;
    }

    last_ = Observation{event.at, *event.temp};
    if (last_->c10 >= high_on_c10) high_ = true;
    else if (last_->c10 <= high_off_c10) high_ = false;
    had_fault_ = false;
    ++accepted_;
    remember(row);
    emit(row, event, "accepted", cost, out);
}

void Monitor::summary(std::ostream& out) const {
    out << "summary accepted=" << accepted_ << " ticks=" << ticks_
        << " timeouts=" << timed_out_ << " deadline_misses=" << missed_
        << " rejected=" << rejected_ << " history_drops=" << dropped_
        << " recent_sample_rows=";
    if (!used_) out << "NA";
    for (std::size_t i = 0; i < used_; ++i) {
        if (i) out << '|';
        out << history_[(oldest_ + i) % retained];
    }
    out << '\n';
}

} // namespace room
