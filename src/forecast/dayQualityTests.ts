import { calculateDayQuality } from "./dayQualityEngine";

const tests = [
  {
    name: "Small clean surf",
    conditions: {
      swellHeightFt: 2.3,
      swellDirection: "140°",
      periodSeconds: 9,
      windDirection: "270°",
      windSpeedKnots: 7,
    },
    expected: "≈67",
  },

  {
    name: "Good groundswell",
    conditions: {
      swellHeightFt: 4,
      swellDirection: "135°",
      periodSeconds: 13,
      windDirection: "300°",
      windSpeedKnots: 8,
    },
    expected: "≈82",
  },

  {
    name: "Epic day",
    conditions: {
      swellHeightFt: 6,
      swellDirection: "150°",
      periodSeconds: 16,
      windDirection: "280°",
      windSpeedKnots: 6,
    },
    expected: "≈93",
  },

  {
    name: "Strong onshore",
    conditions: {
      swellHeightFt: 4,
      swellDirection: "90°",
      periodSeconds: 14,
      windDirection: "90°",
      windSpeedKnots: 18,
    },
    expected: "<60",
  },
];

tests.forEach((test) => {
  const result = calculateDayQuality(test.conditions);

  console.log(
    test.name,
    result.score,
    test.expected
  );
});