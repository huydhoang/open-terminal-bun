/** Framework-agnostic errors raised by domain and application code. */
class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {}
export class NotFoundError extends DomainError {}
export class ConflictError extends DomainError {}
export class UpstreamUnavailableError extends DomainError {}
export class ServiceUnavailableError extends DomainError {}
