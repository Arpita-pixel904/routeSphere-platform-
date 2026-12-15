const sentNotifications = [];

export function resetNotifications() {
  sentNotifications.length = 0;
}

export function getNotificationLog() {
  return sentNotifications;
}

/**
 * Sends SMS/Email/Webhook alerts with bounded failure isolation so notification
 * provider outages never crash critical dispatch transactions.
 */
export async function dispatchNotification({
  shipmentId,
  channel = "SMS_AND_EMAIL",
  recipient,
  message,
  simulateGatewayDown = false,
}) {
  if (simulateGatewayDown) {
    const failedRecord = {
      id: `NTF-${101 + sentNotifications.length}`,
      shipmentId,
      channel,
      recipient,
      message,
      status: "QUEUED_FOR_RETRY",
      error: "Notification gateway timeout (bounded non-blocking failure)",
      timestamp: new Date().toISOString(),
    };
    sentNotifications.push(failedRecord);
    return failedRecord;
  }

  const record = {
    id: `NTF-${101 + sentNotifications.length}`,
    shipmentId,
    channel,
    recipient,
    message,
    status: "SENT",
    timestamp: new Date().toISOString(),
  };
  sentNotifications.push(record);
  return record;
}