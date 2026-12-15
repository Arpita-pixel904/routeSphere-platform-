const ALLOWED_TRANSITIONS = {
  CREATED: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["IN_TRANSIT", "DELAYED", "CANCELLED"],
  IN_TRANSIT: ["DELAYED", "DELIVERED", "CANCELLED"],
  DELAYED: ["IN_TRANSIT", "DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(currentState, nextState) {
  if (currentState === nextState) return true;
  const allowed = ALLOWED_TRANSITIONS[currentState] || [];
  return allowed.includes(nextState);
}

export function transitionShipmentState(shipment, nextState, metadata = {}) {
  if (!canTransition(shipment.status, nextState)) {
    const err = new Error(
      `Invalid state transition from '${shipment.status}' to '${nextState}' for shipment ${shipment.id}`
    );
    err.statusCode = 409;
    throw err;
  }

  const previousState = shipment.status;
  shipment.status = nextState;

  if (metadata.delayReason !== undefined) {
    shipment.delayReason = metadata.delayReason;
  }
  if (metadata.etaMinutes !== undefined) {
    shipment.etaMinutes = metadata.etaMinutes;
  }

  return {
    shipmentId: shipment.id,
    previousState,
    currentState: nextState,
    transitionedAt: new Date().toISOString(),
  };
}