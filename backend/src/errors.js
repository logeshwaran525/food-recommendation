class ApiError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

class LlmUnavailableError extends Error {
  constructor(message, details = undefined) {
    super(message);
    this.name = "LlmUnavailableError";
    this.details = details;
  }
}

function toErrorResponse(error) {
  if (error instanceof ApiError) {
    return {
      statusCode: error.statusCode,
      body: {
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      }
    };
  }

  return {
    statusCode: 500,
    body: {
      error: {
        code: "internal_error",
        message: "Unexpected backend error."
      }
    }
  };
}

module.exports = {
  ApiError,
  LlmUnavailableError,
  toErrorResponse
};
