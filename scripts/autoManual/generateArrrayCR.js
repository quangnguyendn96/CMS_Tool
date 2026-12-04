function updateComponentSubtype(input) {
  const repeatText = "InlineMath(not-accepted-exp)";

  const result = {
    test: null,
    scoringGroups: [
      {
        componentGradingRules: [
          {
            componentId: "803193_008302813_q06_ans01",
            componentType: "Fib_Array",
            componentSubtype: Array(input)
              .fill(repeatText)
              .join(";"),
            autoScore: true,
            rubricRule: null
          }
        ],
        maxScore: 1
      }
    ]
  };

  // Minify JSON thành 1 dòng
  return JSON.stringify(result);
}

// Ví dụ input = 4
const output = updateComponentSubtype(4);

console.log(output);