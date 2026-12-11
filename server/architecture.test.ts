import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const serverRoot = import.meta.dir;

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...sourceFiles(path));
    else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts")) out.push(path);
  }
  return out;
}

function importsIn(file: string): string[] {
  const source = readFileSync(file, "utf8");
  return [...source.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1]);
}

function violations(dir: string, forbidden: RegExp[]): string[] {
  const found: string[] = [];
  for (const file of sourceFiles(join(serverRoot, dir))) {
    for (const specifier of importsIn(file)) {
      if (forbidden.some((pattern) => pattern.test(specifier))) {
        found.push(`${relative(serverRoot, file)} -> ${specifier}`);
      }
    }
  }
  return found;
}

describe("Clean Architecture dependency rule", () => {
  it("domain does not import application, infrastructure or frameworks", () => {
    expect(
      violations("domain", [
        /(^|\/)application(\/|$)/,
        /(^|\/)infrastructure(\/|$)/,
        /^react/,
        /^nitro/,
        /^h3/,
        /^zod/,
        /^@anthropic-ai/,
        /^fast-xml-parser/,
        /^bun:sqlite$/,
      ])
    ).toEqual([]);
  });

  it("application does not import infrastructure or frameworks", () => {
    expect(
      violations("application", [
        /(^|\/)infrastructure(\/|$)/,
        /^react/,
        /^nitro/,
        /^h3/,
        /^zod/,
        /^@anthropic-ai/,
        /^fast-xml-parser/,
        /^bun:sqlite$/,
      ])
    ).toEqual([]);
  });
});
