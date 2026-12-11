import { HTTPError } from "nitro/h3";
import {
  ConflictError,
  NotFoundError,
  ServiceUnavailableError,
  UpstreamUnavailableError,
  ValidationError,
} from "../domain/errors";

/** HTTP error carrying the frontend's `{ error }` body in addition to H3's fields. */
export function httpError(status: number, message: string, headers?: HeadersInit): HTTPError {
  return new HTTPError({ status, message, body: { error: message }, headers });
}

/** Map domain/application failures to stable HTTP responses. */
export function toHttpError(err: unknown): HTTPError {
  if (err instanceof HTTPError) return err;
  if (err instanceof ValidationError) return httpError(400, err.message);
  if (err instanceof NotFoundError) return httpError(404, err.message);
  if (err instanceof ConflictError) return httpError(409, err.message);
  if (err instanceof ServiceUnavailableError) return httpError(503, err.message);
  if (err instanceof UpstreamUnavailableError) {
    console.error("[api] upstream failure:", err.message);
    return httpError(502, "All data providers are temporarily unavailable. Try again shortly.");
  }
  console.error("[api] unexpected error:", err);
  return httpError(500, "Internal server error");
}
