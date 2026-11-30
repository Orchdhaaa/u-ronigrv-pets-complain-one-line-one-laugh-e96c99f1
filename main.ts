// Pets Complain: One Line, One Laugh — make.fun program/v1 entry.
//
// Writes a single complaint (1 to 140 characters) from a pet cat to its
// human, to entry.txt in the output directory. No network, no secrets,
// no reads outside this repository. The cat's grievance is narrow and
// cat-only: the human keeps shutting the bathroom door, as if the cat's
// daily supervision of the household were optional.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "You keep shutting the bathroom door like my supervision is optional. I run this house; I need to see the plumbing.";

// Gate the line exactly the way the sealed scorer does: UTF-8 text of
// 1 to 140 characters, not only white space, exactly one line, no em
// dash, no control characters.
function gateCheck(text: string): number {
  const count = [...text].length;
  if (count < 1 || count > 140) {
    throw new Error(`entry is ${count} characters, outside the 1-140 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is whitespace-only");
  }
  if (text !== text.trim()) {
    throw new Error("entry has leading or trailing whitespace");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("entry must be exactly one line");
  }
  if (text.includes("\u2014")) {
    throw new Error("entry contains an em dash");
  }
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f]/.test(text)) {
    throw new Error("entry contains a control character");
  }
  return count;
}

const chars = gateCheck(ENTRY);

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY, "utf8");

// Read it back and prove the file on disk is exactly the gated line:
// a stray newline or a partial write must fail loudly, not ship.
// Compare bytes as well as text so an encoding drift between the
// in-memory string and the file cannot slip through unnoticed.
const written = readFileSync(outPath, "utf8");
if (written !== ENTRY) {
  throw new Error("entry.txt on disk does not match the gated entry");
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(ENTRY, "utf8")) {
  throw new Error("entry.txt byte length does not match the gated entry");
}
gateCheck(written);
console.log(`wrote ${chars} characters to ${outPath}`);
