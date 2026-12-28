export interface NotificationMessage {
  /** The email address of the learner. */
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html: string;
}

export interface INotifier {
  /** Fails with an ExternalServiceError when no message can be sent right now. */
  checkConnection(): Promise<void>;
  send(message: NotificationMessage): Promise<void>;
}
