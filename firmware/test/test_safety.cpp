#include "../safety/safety.hpp"
#include <cstdio>
#include <cstring>
static int fails = 0;
#define CHECK(c, m) do { if (!(c)) { std::printf("FAIL: %s\n", m); fails++; } } while (0)
using namespace fl;
static Inputs ok(float duty = 0.5f) { return {duty, 40.0f, true, false, false, 1000, true}; }
int main() {
  { Safety s; Outputs o = s.step({0.8f, 25, false, false, false, 0, false}, 1); CHECK(o.heaterDuty == 0 && !o.pumpOn && !o.fault, "S-1 boots with everything off"); }
  { Safety s; Outputs o = s.step(ok(1.0f), 1); CHECK(o.heaterDuty <= 0.0501f, "ramp limited to 5 percent per second"); for (int i = 0; i < 60; i++) o = s.step(ok(1.0f), 1); CHECK(o.heaterDuty <= MAX_DUTY + 1e-6f && o.heaterDuty > 0.8f, "duty capped at 85 percent"); }
  { Safety s; Inputs i = ok(); i.waterC = 70.0f; Outputs o = s.step(i, 1); CHECK(o.fault && o.heaterDuty == 0 && !o.pumpOn && !std::strcmp(o.reason, "over_temp"), "S-3 over-temperature cuts heater and latches"); o = s.step(ok(), 1); CHECK(o.fault, "latched until acknowledged"); s.resetAfterOperatorAck(); o = s.step(ok(), 1); CHECK(!o.fault, "operator ack clears"); }
  { Safety s; Inputs i = ok(); i.flowSeen = false; i.pumpOnMs = 3500; Outputs o = s.step(i, 1); CHECK(o.fault && !std::strcmp(o.reason, "no_flow"), "S-2 no flow after 3 s stops everything"); }
  { Safety s; Inputs i = ok(); i.flowSeen = false; i.pumpOnMs = 500; Outputs o = s.step(i, 1); CHECK(!o.fault && o.heaterDuty == 0, "never heat without flow (grace period)"); }
  { Safety s; Inputs i = ok(); i.estop = true; Outputs o = s.step(i, 1); CHECK(o.fault && o.heaterDuty == 0 && !o.pumpOn, "S-5 e-stop"); }
  { Safety s; Inputs i = ok(); i.thermostatOpen = true; Outputs o = s.step(i, 1); CHECK(o.fault && !std::strcmp(o.reason, "thermostat"), "S-4 thermostat open"); }
  { Safety s; Inputs i = ok(-0.4f); Outputs o = s.step(i, 1); CHECK(o.heaterDuty == 0, "negative request clamps to zero"); }
  if (fails) { std::printf("%d failed\n", fails); return 1; } std::printf("all firmware safety tests passed\n"); return 0;
}
