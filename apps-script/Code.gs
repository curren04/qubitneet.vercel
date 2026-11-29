const REPORT_SENDER_NAME = "NEET Pulse";
const REPORT_SECRET_PROPERTY = "NEET_PULSE_REPORT_SECRET";
const SENT_PREFIX = "NEET_PULSE_SENT_";
const SENT_RETENTION_MS = 180 * 24 * 60 * 60 * 1000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const body = JSON.parse(e?.postData?.contents || "{}");
    const properties = PropertiesService.getScriptProperties();
    const expectedSecret = properties.getProperty(REPORT_SECRET_PROPERTY) || "";
    if (!expectedSecret || !constantTimeEqual(String(body.secret || ""), expectedSecret)) {
      return jsonOutput({ ok: false, error: "unauthorized" });
    }

    const recipient = String(body.to || "").trim();
    const subject = String(body.subject || "").trim();
    const plainBody = String(body.text || "");
    const htmlBody = String(body.html || "");
    const idempotencyKey = String(body.idempotencyKey || "").trim();
    if (!isValidEmail(recipient) || !subject || !idempotencyKey || (!plainBody && !htmlBody)) {
      return jsonOutput({ ok: false, error: "invalid_report" });
    }
    if (subject.length > 180 || plainBody.length > 18000 || htmlBody.length > 30000) {
      return jsonOutput({ ok: false, error: "report_too_large" });
    }

    lock.waitLock(10000);
    try {
      const propertyKey = SENT_PREFIX + digestHex(idempotencyKey);
      if (properties.getProperty(propertyKey)) return jsonOutput({ ok: true, duplicate: true });
      if (MailApp.getRemainingDailyQuota() < 1) {
        return jsonOutput({ ok: false, error: "daily_mail_quota_reached" });
      }

      MailApp.sendEmail({
        to: recipient,
        subject: subject,
        body: plainBody || "Open this message in an HTML-capable email app to view the report.",
        htmlBody: htmlBody || undefined,
        name: REPORT_SENDER_NAME,
      });
      properties.setProperty(propertyKey, String(Date.now()));
      pruneSentKeys(properties);
      return jsonOutput({ ok: true });
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return jsonOutput({ ok: false, error: "send_failed" });
  }
}

function jsonOutput(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function digestHex(value) {
  return Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    value,
    Utilities.Charset.UTF_8
  ).map((byte) => (byte + 256).toString(16).slice(-2)).join("");
}

function constantTimeEqual(left, right) {
  const a = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, left, Utilities.Charset.UTF_8);
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, right, Utilities.Charset.UTF_8);
  let difference = a.length ^ b.length;
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    difference |= (a[index] || 0) ^ (b[index] || 0);
  }
  return difference === 0;
}

function pruneSentKeys(properties) {
  const now = Date.now();
  for (const [key, value] of Object.entries(properties.getProperties())) {
    if (!key.startsWith(SENT_PREFIX)) continue;
    if (now - Number(value) > SENT_RETENTION_MS) properties.deleteProperty(key);
  }
}
