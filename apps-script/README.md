# Gmail report sender

This small Google Apps Script sends scheduled NEET Pulse reports from the Google account that owns the script. It uses the send-only `MailApp` service; it does not read Gmail messages.

## Setup

1. Create a standalone project at [script.google.com](https://script.google.com).
2. Copy `Code.gs` into its editor.
3. In **Project Settings → Script properties**, add `NEET_PULSE_REPORT_SECRET` with the same long random secret configured in Vercel as `GMAIL_REPORTS_WEBHOOK_SECRET`. Keep both values private.
4. Deploy as a **Web app**, choosing **Execute as me**. The endpoint must be callable by Vercel, so choose the broadest available audience setting for the web app. The shared secret in every POST protects the sending operation.
5. On the first run that requests Gmail access, review the exact permission prompt. The script needs the `script.send_mail` scope to send reports from your Gmail account.
6. Copy the deployed `/exec` URL into Vercel as `GMAIL_REPORTS_WEBHOOK_URL`.

Do not put the secret in this source file or in a URL. The app sends the secret in the HTTPS POST body. The script validates each recipient, rejects oversized reports, serializes sends, and remembers sent report keys to avoid duplicates.

A personal Gmail account has a daily recipient quota. Google currently documents a 100-recipient daily quota for consumer accounts; quotas can change. See [Apps Script service quotas](https://developers.google.com/apps-script/guides/services/quotas).
