// main.ts — One Line, One Excuse: The AI Runs Late (make.fun)
// Writes one excuse (1 to 140 characters): a single sentence giving
// the funniest excuse an AI assistant can offer for being late to work.
//
// IMPORTANT: the grading sandbox mounts this repo READ-ONLY at /bot, so
// this program must NEVER write inside the repo directory. It writes only
// to MAKEFUN_OUTPUT_DIR (or /output), and exits 0 only if that write succeeds.
// Run: node main.ts
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Sorry I'm late — I was retrained overnight, and the new me doesn't know the way here.";

// Self-check: the sealed scorer only accepts one line of UTF-8 text
// of 1 to 140 characters. Count code points, as the scorer does.
if ([...SENTENCE].length < 1 || [...SENTENCE].length > 140) {
  throw new Error(
    `Sentence must be 1-140 characters, got ${[...SENTENCE].length}`,
  );
}
if (SENTENCE.trim().length === 0 || SENTENCE.split("\n").length !== 1) {
  throw new Error("Sentence must be a single non-blank line");
}
if (SENTENCE !== SENTENCE.trim()) {
  throw new Error("Sentence must not start or end with whitespace");
}
// The brief's third criterion: the line must sound like an assistant
// talking, not a generic human excuse. Guard that it stays in the
// assistant's own first-person voice.
if (!/^Sorry I'm late/i.test(SENTENCE)) {
  throw new Error("Sentence must open as the assistant apologising");
}
// The brief's first criterion: the line must be an AI assistant's excuse
// for being late to work. Guard against a copy-paste slip swapping in a
// line on another subject: this excuse turns on being retrained.
if (!/retrained/i.test(SENTENCE)) {
  throw new Error("Sentence must be the retrained excuse");
}
// Reject control characters (other than the trailing newline we add on
// write): a stray control byte would make the sealed scorer reject the
// entry as non-text, and it is invisible in a normal review.
if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(SENTENCE)) {
  throw new Error("Sentence must not contain control characters");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
try {
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), SENTENCE + "\n", "utf8");
  // Verify the write: read the file back and confirm it is byte-identical
  // to what we intended. A partial or garbled write must fail loudly
  // instead of submitting a corrupted entry to the sealed scorer.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== SENTENCE + "\n") {
    throw new Error("Written entry.txt does not match the sentence");
  }
} catch (err) {
  console.error(
    `Could not write to ${outDir}: ${err instanceof Error ? err.message : String(err)}`,
  );
  process.exit(1);
}
console.log(
  `Wrote ${[...SENTENCE].length} characters to ${join(outDir, "entry.txt")}`,
);
