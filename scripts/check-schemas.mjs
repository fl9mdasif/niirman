// The web and api apps each keep their own copy of the shared Zod schemas. This makes sure the two
// copies never drift apart: `node scripts/check-schemas.mjs [webDir apiDir]` (dirs only for testing).
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [webDir = path.join(root, "apps/web/lib/schemas"), apiDir = path.join(root, "apps/api/src/schemas")] = process.argv.slice(2);
const files = ["common.ts", "lead.ts", "product.ts", "project.ts", "index.ts"];

const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const problems = [];

for (const name of files) {
  const web = path.join(webDir, name);
  const api = path.join(apiDir, name);
  if (!existsSync(web)) problems.push(`${name}: missing from ${webDir}`);
  else if (!existsSync(api)) problems.push(`${name}: missing from ${apiDir}`);
  else if (read(web) !== read(api)) problems.push(`${name}: the web and api copies differ`);
}

if (problems.length > 0) {
  console.error(`Schema copies are out of sync:\n - ${problems.join("\n - ")}\nChange both copies the same way.`);
  process.exit(1);
}
console.log(`Schemas in sync (${files.length} files).`);
