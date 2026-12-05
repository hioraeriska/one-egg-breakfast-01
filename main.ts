import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

const plate = readFileSync(join(here, "plate.jpg"));

if (plate.length < 4 || plate[0] !== 0xff || plate[1] !== 0xd8 || plate[plate.length - 2] !== 0xff || plate[plate.length - 1] !== 0xd9) {
  throw new Error("plate.jpg is not a whole JPEG (bad start/end markers)");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(target, plate);

const written = statSync(target);
if (written.size !== plate.length) {
  throw new Error(`entry.png size mismatch: wrote ${written.size}, expected ${plate.length}`);
}
if (written.size > 1048576) {
  throw new Error(`entry.png is ${written.size} bytes, over the 1 MiB cap`);
}
console.log(`wrote ${target} (${written.size} bytes)`);
