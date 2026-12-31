import type { NotificationMessage } from '../../infrastructure/notifier/notifier';

export interface EmailContent {
  readonly subject: string;
  readonly heading: string;
  readonly lines: readonly string[];
  readonly buttonText: string;
  readonly buttonUrl: string;
  /** Says why the learner gets this email and how to stop it. */
  readonly footer: string;
}

const HTML_CODES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** The same content as plain text and as HTML, because not every email app shows HTML. */
export function buildEmail(to: string, content: EmailContent): NotificationMessage {
  return { to, subject: content.subject, text: buildText(content), html: buildHtml(content) };
}

function buildText({ heading, lines, buttonText, buttonUrl, footer }: EmailContent): string {
  return [heading, '', ...lines, '', `${buttonText}: ${buttonUrl}`, '', footer].join('\n');
}

function buildHtml({ heading, lines, buttonText, buttonUrl, footer }: EmailContent): string {
  const paragraphs = lines.map((line) => `<p style="margin:0 0 8px">${escapeHtml(line)}</p>`);
  return [
    '<div style="max-width:480px;margin:0 auto;padding:24px;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#1a1d26">',
    `<h1 style="margin:0 0 16px;font-size:22px">${escapeHtml(heading)}</h1>`,
    ...paragraphs,
    `<p style="margin:24px 0"><a href="${escapeHtml(buttonUrl)}" style="display:inline-block;padding:12px 24px;border-radius:24px;background:#e8b34b;color:#0b0c10;font-weight:bold;text-decoration:none">${escapeHtml(buttonText)}</a></p>`,
    `<p style="margin:0;font-size:13px;color:#5b5e66">${escapeHtml(footer)}</p>`,
    '</div>',
  ].join('\n');
}

/** Names and topic titles are written by people, so they must never become part of the HTML. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => HTML_CODES[character] ?? character);
}
