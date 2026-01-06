import { CustomError } from "./custom.error";

export class ConflictError extends CustomError {
  statusCode = 409;

  constructor(message: string = "Conflict") {
    super(message);

    Object.setPrototypeOf(this, ConflictError.prototype);
  }

  serializeErrors() {
    return { message: this.message };
  }
}

/**
 * @deprecated Use ConflictError instead
 */
export class ConflictErrorJSON extends CustomError {
  statusCode = 409;

  constructor(message: string = "Conflict") {
    super(message);

    Object.setPrototypeOf(this, ConflictErrorJSON.prototype);
  }

  serializeErrors() {
    return { message: this.message };
  }
}
