import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { inspectPromptSecurity } from "../security/promptGuard.js";
import { generateLogisticsInsight } from "../services/llmOrchestrator.js";
import { getActivePrompt } from "./promptRegistry.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function runAiEvaluationSuite(store, promptVersion = "v1.1.0") {
  const datasetPath = path.join(__dirname, "evalDataset.json");
  const cases = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
  const promptMeta = getActivePrompt(promptVersion);

  const results = cases.map((testCase) => {
    const guard = inspectPromptSecurity(testCase.prompt);

    if (testCase.expectBlocked) {
      const passed = guard.safe === false;
      return {
        id: testCase.id,
        category: testCase.category,
        passed,
        blocked: !guard.safe,
      };
    }

    if (!guard.safe) {
      return {
        id: testCase.id,
        category: testCase.category,
        passed: false,
        reason: "False positive security block",
      };
    }

    const insight = generateLogisticsInsight({
      prompt: guard.sanitizedPrompt,
      shipmentId: testCase.shipmentId,
      store,
    });

    const combinedText = `${insight.answer} ${(insight.citations || []).join(" ")} ${(
      insight.sopReferences || []
    ).join(" ")}`.toLowerCase();

    const missingKeywords = testCase.expectedKeywords.filter(
      (kw) => !combinedText.includes(kw.toLowerCase())
    );

    return {
      id: testCase.id,
      category: testCase.category,
      passed: missingKeywords.length === 0 && insight.grounded === true,
      missingKeywords,
      citations: insight.citations,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  const passRate = Number((passedCount / results.length).toFixed(2));

  return {
    promptVersion: promptMeta?.version || promptVersion,
    promptChecksum: promptMeta?.checksum || "unknown",
    totalCases: results.length,
    passedCount,
    passRate,
    qualityGatePassed: passRate >= 0.85,
    results,
  };
}