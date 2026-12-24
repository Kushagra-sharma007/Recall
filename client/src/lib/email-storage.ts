const EMAIL_STORAGE_KEY = 'recall.email';

export function getEmail(): string | undefined {
  return localStorage.getItem(EMAIL_STORAGE_KEY) ?? undefined;
}

export function saveEmail(email: string): void {
  localStorage.setItem(EMAIL_STORAGE_KEY, email);
}

export function clearEmail(): void {
  localStorage.removeItem(EMAIL_STORAGE_KEY);
}
