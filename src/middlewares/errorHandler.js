import { NextResponse } from "next/server";

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function ok(data, init = {}) {
  return NextResponse.json({ success: true, data }, init);
}

export function created(data) {
  return ok(data, { status: 201 });
}

export function fail(status, message, details) {
  return NextResponse.json(
    { success: false, error: { message, details } },
    { status },
  );
}

/** Wrap an async route handler so thrown errors become JSON responses. */
export function handler(fn) {
  return async (req, ctx) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) {
        return fail(err.status, err.message, err.details);
      }
      if (err?.name === "ZodError") {
        return fail(400, "Validation failed", err.errors);
      }
      if (err?.code === 11000) {
        return fail(409, "Duplicate value", err.keyValue);
      }
      console.error("[API ERROR]", err);
      return fail(500, "Internal server error");
    }
  };
}
