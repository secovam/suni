const UNIQUE_VIOLATION = "23505";

// Drizzle wraps the driver error, and the SQLSTATE lives on its cause.
export function isUniqueViolation(error: Error) {
  return (
    error.cause instanceof Error &&
    "code" in error.cause &&
    error.cause.code === UNIQUE_VIOLATION
  );
}
