import type { H3Event } from "nitro";
import { readBody } from "nitro/h3";
import type { z } from "zod";
import { ValidationError } from "../domain/errors";

function describe(error: z.ZodError): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.join(".");
      return path ? `${path}: ${issue.message}` : issue.message;
    })
    .join("; ");
}

export async function parseBody<T>(event: H3Event, schema: z.ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await readBody(event);
  } catch {
    throw new ValidationError("invalid JSON body");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ValidationError(describe(parsed.error));
  return parsed.data;
}

export function requireParam(event: H3Event, name: string): string {
  const value = event.context.params?.[name];
  if (!value) throw new ValidationError(`${name} is required`);
  return value;
}

export function intParam(event: H3Event, name: string): number {
  const value = Number(requireParam(event, name));
  if (!Number.isInteger(value) || value < 1) throw new ValidationError(`${name} must be a positive integer`);
  return value;
}

/** Parse a comma-separated symbol list, uppercasing and de-duplicating it. */
export function symbolList(value: unknown, max: number): string[] {
  const raw = Array.isArray(value) ? value.join(",") : String(value ?? "");
  return [
    ...new Set(
      raw
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    ),
  ].slice(0, max);
}

export function optionalSymbol(value: unknown): string | null {
  if (value === undefined || value === null || value === "") return null;
  return String(value).toUpperCase();
}

export function optionalString(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  return String(value);
}

export function optionalNumber(value: unknown): number | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function marketRegion(value: unknown): "us" | "eu" {
  return value === "eu" ? "eu" : "us";
}
