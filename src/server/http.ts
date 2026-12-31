/**
 * External fetches used by the aggregators.
 *
 * Every upstream is a third party that can stall; a fetch without a limit can
 * hold an API request (and the whole matrix refresh) open indefinitely. The
 * timeout covers both the response headers and reading the body.
 */
export const UPSTREAM_TIMEOUT_MS = 8_000;

export function fetchWithTimeout(
  input: string | URL | Request,
  init: RequestInit = {},
  timeoutMs: number = UPSTREAM_TIMEOUT_MS
): Promise<Response> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const signal = init.signal ? AbortSignal.any([init.signal, timeout]) : timeout;
  return fetch(input, { ...init, signal });
}
