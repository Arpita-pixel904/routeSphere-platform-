const telemetryMetrics = {
  startedAt: new Date().toISOString(),
  totalRequests: 0,
  errorRequests: 0,
  latenciesMs: [],
  aiMetrics: {
    totalQueries: 0,
    blockedQueries: 0,
    estimatedPromptTokens: 0,
    estimatedCompletionTokens: 0,
  },
};

export function resetMetrics() {
  telemetryMetrics.startedAt = new Date().toISOString();
  telemetryMetrics.totalRequests = 0;
  telemetryMetrics.errorRequests = 0;
  telemetryMetrics.latenciesMs = [];
  telemetryMetrics.aiMetrics = {
    totalQueries: 0,
    blockedQueries: 0,
    estimatedPromptTokens: 0,
    estimatedCompletionTokens: 0,
  };
}

export function recordAiUsage({ promptText = "", answerText = "", blocked = false }) {
  telemetryMetrics.aiMetrics.totalQueries += 1;
  if (blocked) {
    telemetryMetrics.aiMetrics.blockedQueries += 1;
    return;
  }
  telemetryMetrics.aiMetrics.estimatedPromptTokens += Math.ceil(promptText.length / 4);
  telemetryMetrics.aiMetrics.estimatedCompletionTokens += Math.ceil(answerText.length / 4);
}

export function getObservabilitySnapshot() {
  const count = telemetryMetrics.latenciesMs.length;
  const avgLatencyMs =
    count > 0
      ? Number((telemetryMetrics.latenciesMs.reduce((a, b) => a + b, 0) / count).toFixed(2))
      : 0;
  const sorted = [...telemetryMetrics.latenciesMs].sort((a, b) => a - b);
  const p95LatencyMs = count > 0 ? sorted[Math.min(count - 1, Math.floor(count * 0.95))] : 0;

  return {
    service: "routesphere-backend",
    startedAt: telemetryMetrics.startedAt,
    http: {
      totalRequests: telemetryMetrics.totalRequests,
      errorRequests: telemetryMetrics.errorRequests,
      avgLatencyMs,
      p95LatencyMs,
    },
    ai: telemetryMetrics.aiMetrics,
  };
}

export function securityAndObservabilityMiddleware(req, res, next) {
  // Security Hardening Headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");

  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    telemetryMetrics.totalRequests += 1;
    if (res.statusCode >= 400) {
      telemetryMetrics.errorRequests += 1;
    }
    telemetryMetrics.latenciesMs.push(duration);
    if (telemetryMetrics.latenciesMs.length > 500) {
      telemetryMetrics.latenciesMs.shift();
    }
  });

  next();
}