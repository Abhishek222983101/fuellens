// FuelLens emulator safety logic (header-only, no Arduino dependencies so it is unit-tested natively). Outputs default OFF; hard caps are compile-time.
#pragma once
#include <cstdint>
namespace fl {
constexpr float MAX_WATER_C = 70.0f;      // firmware cut-off (a mechanical thermostat at 70 C is in series in hardware)
constexpr float MAX_DUTY = 0.85f;         // never above 85 % heater duty
constexpr float MAX_RAMP_PER_S = 0.05f;   // duty may rise by at most 5 % per second
constexpr uint32_t NO_FLOW_MS = 3000;     // pump must show flow within 3 s
struct Inputs { float requestedDuty; float waterC; bool flowSeen; bool estop; bool thermostatOpen; uint32_t pumpOnMs; bool pumpRequested; bool pumpOnMsOver() const { return pumpOnMs > NO_FLOW_MS; } };
struct Outputs { float heaterDuty; bool pumpOn; bool fault; const char* reason; };
class Safety {
 public:
  Safety() = default;  // boot state: everything off, no latched fault
  Outputs step(const Inputs& in, float dtSeconds) {
    Outputs o{0.0f, false, latched_, reason_};
    if (in.estop) { latch("estop"); }
    if (in.thermostatOpen) { latch("thermostat"); }
    if (in.waterC >= MAX_WATER_C) { latch("over_temp"); }
    if (in.pumpRequested && !in.flowSeen && in.pumpOnMsOver()) { latch("no_flow"); }
    if (latched_) { duty_ = 0.0f; o.fault = true; o.reason = reason_; o.pumpOn = false; o.heaterDuty = 0.0f; return o; }
    o.pumpOn = in.pumpRequested;
    float want = in.requestedDuty < 0 ? 0 : in.requestedDuty > MAX_DUTY ? MAX_DUTY : in.requestedDuty;
    if (!in.pumpRequested || !in.flowSeen) want = 0.0f;                   // never heat without circulating water
    float maxUp = duty_ + MAX_RAMP_PER_S * dtSeconds; duty_ = want > maxUp ? maxUp : want; o.heaterDuty = duty_; return o;
  }
  void resetAfterOperatorAck() { latched_ = false; reason_ = ""; duty_ = 0.0f; }
 private:
  void latch(const char* r) { if (!latched_) { latched_ = true; reason_ = r; } }
  bool latched_ = false; const char* reason_ = ""; float duty_ = 0.0f;
};
}  // namespace fl
