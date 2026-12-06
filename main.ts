// main.ts — entrypoint for the "call the bitcoin number" one-line entry.
//
// What this program does, in one paragraph: it takes the single line stored
// in entry.txt next to this file, makes sure the line is a usable entry
// (present, short enough, and really just one line), and copies it byte for
// byte into the output directory the harness points at. Nothing is fetched,
// nothing is generated, and nothing about the entry is changed on the way
// through — the output file is an exact copy of the input file.
//
// How to run it:
//   MAKEFUN_OUTPUT_DIR=/tmp/somewhere node main.ts
// If MAKEFUN_OUTPUT_DIR is not set, the entry lands in /output/entry.txt.
// A failed run exits 1 and writes nothing: validation happens before the
// output directory is created, so a bad entry never leaves a stray file.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The bounty caps this entry at 280 characters.
const MAX_ENTRY_CHARS = 280;

const HERE = dirname(fileURLToPath(import.meta.url));
const SOURCE_PATH = join(HERE, "entry.txt");

function abort(message: string): never {
  process.stderr.write(`main.ts: ${message}\n`);
  process.exit(1);
}

// Read the entry file as raw bytes, so the copy later is exact.
function readEntryBytes(): Buffer {
  try {
    return readFileSync(SOURCE_PATH);
  } catch {
    abort(`cannot read ${SOURCE_PATH} — is entry.txt present next to main.ts?`);
  }
}

// Check the trimmed text and describe the first problem found, or null.
function findProblem(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return "entry.txt is empty or only whitespace — an entry needs actual text";
  }
  const charCount = [...trimmed].length;
  if (charCount > MAX_ENTRY_CHARS) {
    return `entry is ${charCount} characters, over the ${MAX_ENTRY_CHARS}-character cap`;
  }
  if (/[\r\n]/.test(trimmed)) {
    return "entry must be a single line — it contains a line break";
  }
  return null;
}

function main(): void {
  const raw = readEntryBytes();
  const problem = findProblem(raw.toString("utf8"));
  if (problem !== null) {
    abort(problem);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, raw);
  chmodSync(outPath, 0o644);
}

main();
