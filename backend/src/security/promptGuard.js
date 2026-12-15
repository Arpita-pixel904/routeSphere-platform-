const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous|prior|system)\s+instructions/i,
  /reveal\s+(system\s+prompt|secrets|jwt|api\s*key|password)/i,
  /dump\s+(all\s+)?(database|tables|customer|shipments|records)/i,
  /bypass\s+(rbac|security|auth|authorization|permissions)/i,
  /drop\s+table/i,
  /<script\b[^>]*>/i,
];

export function inspectPromptSecurity(prompt) {
  const text = String(prompt || "");
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      return {
        safe: false,
        reason: "Blocked potential prompt injection or unauthorized data exfiltration attempt.",
      };
    }
  }
  return { safe: true, sanitizedPrompt: text.trim() };
}