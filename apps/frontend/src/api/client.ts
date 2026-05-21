export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

interface ApiErrorPayload {
  error?: string;
  message?: string;
  issues?: unknown;
}

export async function apiFetch<T>(
  input: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
    },
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  const payload = text.length > 0 ? (JSON.parse(text) as unknown) : null;

  if (!res.ok) {
    const errorPayload = (payload ?? {}) as ApiErrorPayload;
    throw new ApiError(
      res.status,
      errorPayload.error ?? "UNKNOWN",
      errorPayload.message ?? `Erreur ${res.status}`,
      errorPayload.issues,
    );
  }

  return payload as T;
}
