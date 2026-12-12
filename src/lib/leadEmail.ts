import { BUSINESS_EMAIL } from './constants';
import type { LeadEntry } from './serverStorage';

const leadTypes: Record<string, string> = {
  callback: 'Callback',
  portfolio_review: 'Portfolio review',
  health_check: 'Financial health check',
};

export async function sendLeadEmails(lead: LeadEntry): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey && !from) return;
  if (!apiKey || !from) {
    console.error('[Resend] Lead email is not fully configured.');
    return;
  }

  const inbox = process.env.LEAD_NOTIFICATION_EMAIL?.trim() || BUSINESS_EMAIL;

  async function send(
    kind: 'business' | 'visitor',
    to: string,
    subject: string,
    body: string,
    replyTo?: string,
  ) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + apiKey,
          'Content-Type': 'application/json',
          'Idempotency-Key': `lead/${lead.id}/${kind}`,
        },
        body: JSON.stringify({ from, to: [to], subject, text: body, reply_to: replyTo }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        console.error(`[Resend] ${kind} email rejected for lead ${lead.id} (HTTP ${response.status}).`);
      }
    } catch {
      console.error(`[Resend] ${kind} email request failed for lead ${lead.id}.`);
    }
  }

  const requestType = leadTypes[lead.type] ?? 'Enquiry';
  const businessEmail = send(
    'business',
    inbox,
    'New Nexgen Finser enquiry: ' + requestType,
    [
      'A new enquiry is available in the Nexgen Finser admin dashboard.',
      `Reference: ${lead.id}`,
      `Name: ${lead.name}`,
      `Phone: ${lead.phone}`,
      `Email: ${lead.email ?? 'Not provided'}`,
    ].join('\n'),
    lead.email,
  );

  if (!lead.email) {
    await businessEmail;
    return;
  }

  await Promise.all([
    businessEmail,
    send(
      'visitor',
      lead.email,
      'Nexgen Finser received your enquiry',
      [
        'Thank you for contacting Nexgen Finser. We received your enquiry and will be in touch.',
        `Request: ${requestType}`,
        `Reference: ${lead.id}`,
        'If you did not submit this request, you can disregard this email.',
      ].join('\n\n'),
      inbox,
    ),
  ]);
}
