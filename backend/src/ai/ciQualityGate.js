import { store } from "../store/memoryStore.js";
import { runAiEvaluationSuite } from "./promptEvaluator.js";

const report = runAiEvaluationSuite(store, "v1.1.0");

console.log("=== RouteSphere CI AI Quality Gate ===");
console.log(`Prompt Version : ${report.promptVersion} (${report.promptChecksum})`);
console.log(`Passed Cases   : ${report.passedCount}/${report.totalCases}`);
console.log(`Pass Rate      : ${report.passRate}`);

if (!report.qualityGatePassed) {
  console.error("AI Quality Gate FAILED: Pass rate below threshold (0.85)");
  process.exit(1);
}

console.log("AI Quality Gate PASSED!");
process.exit(0);