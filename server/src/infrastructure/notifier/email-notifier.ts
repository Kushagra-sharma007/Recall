import { createTransport, type Transporter } from 'nodemailer';

import { SMTP_TIMEOUT_MS, SMTP_TLS_PORT } from '../../common/constants/notifications';
import { ExternalServiceError } from '../../common/errors/http-errors';
import type { INotifier, NotificationMessage } from './notifier';

export interface EmailSettings {
  readonly host: string;
  readonly port: number;
  readonly user: string;
  readonly password: string;
  /** What the learner sees as the sender. */
  readonly from: string;
}

export class EmailNotifier implements INotifier {
  private readonly transporter: Transporter;

  constructor({ host, port, user, password, from }: EmailSettings) {
    this.transporter = createTransport(
      {
        host,
        port,
        secure: port === SMTP_TLS_PORT,
        auth: { user, pass: password },
        connectionTimeout: SMTP_TIMEOUT_MS,
        greetingTimeout: SMTP_TIMEOUT_MS,
        socketTimeout: SMTP_TIMEOUT_MS,
      },
      { from },
    );
  }

  async checkConnection(): Promise<void> {
    await wrapEmailErrors(() => this.transporter.verify());
  }

  async send(message: NotificationMessage): Promise<void> {
    await wrapEmailErrors(() => this.transporter.sendMail(message));
  }
}

async function wrapEmailErrors(task: () => Promise<unknown>): Promise<void> {
  try {
    await task();
  } catch (error) {
    throw new ExternalServiceError('Email', error instanceof Error ? error.message : 'not sent');
  }
}
