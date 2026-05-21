export class HttpError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = "HttpError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export class NotFoundError extends HttpError {
  constructor(message = "Ressource introuvable") {
    super(404, "NOT_FOUND", message);
  }
}

export class UpstreamError extends HttpError {
  constructor(message = "Erreur d'un service externe") {
    super(502, "UPSTREAM_ERROR", message);
  }
}
