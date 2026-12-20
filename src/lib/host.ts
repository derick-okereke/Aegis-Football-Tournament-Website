export const HOST_TOKEN_KEY = 'aegis-host-token';
export const HOST_EVENT = 'aegis-host-session-change';

export function getHostToken(): string | null {
  if (typeof window === 'undefined') return null;
  return sessionStorage.getItem(HOST_TOKEN_KEY);
}

export function setHostToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) sessionStorage.setItem(HOST_TOKEN_KEY, token);
  else sessionStorage.removeItem(HOST_TOKEN_KEY);
  window.dispatchEvent(new Event(HOST_EVENT));
}
