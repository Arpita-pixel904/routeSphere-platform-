class DispatchEventBus {
  constructor() {
    this.reset();
  }

  reset() {
    this.processedKeys = new Map();
    this.eventLog = [];
    this.deadLetterQueue = [];
  }

  /**
   * Publishes an event with idempotency protection and bounded retry handling.
   */
  async publish({ idempotencyKey, eventType, payload, handler, maxRetries = 3 }) {
    if (idempotencyKey && this.processedKeys.has(idempotencyKey)) {
      return {
        status: "DUPLICATE_SKIPPED",
        idempotencyKey,
        cachedResult: this.processedKeys.get(idempotencyKey),
      };
    }

    let attempt = 0;
    let lastError = null;

    while (attempt < maxRetries) {
      attempt += 1;
      try {
        const result = handler ? await handler(payload, attempt) : { acknowledged: true };
        const record = {
          id: `EVT-${1001 + this.eventLog.length}`,
          idempotencyKey: idempotencyKey || null,
          eventType,
          payload,
          attempts: attempt,
          status: "PROCESSED",
          result,
          processedAt: new Date().toISOString(),
        };
        this.eventLog.push(record);
        if (idempotencyKey) {
          this.processedKeys.set(idempotencyKey, record);
        }
        return record;
      } catch (err) {
        lastError = err;
      }
    }

    const dlqRecord = {
      id: `DLQ-${101 + this.deadLetterQueue.length}`,
      idempotencyKey: idempotencyKey || null,
      eventType,
      payload,
      attempts: attempt,
      error: lastError?.message || "Unknown handler failure",
      failedAt: new Date().toISOString(),
    };
    this.deadLetterQueue.push(dlqRecord);
    return { status: "DEAD_LETTERED", record: dlqRecord };
  }
}

export const dispatchEventBus = new DispatchEventBus();