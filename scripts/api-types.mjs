// Makes src/types/api.d.ts from contracts/openapi.json.
// Usage: npm run api:types            npm run api:check (only compares)
//
// The API sends money and quantities as text, so that no digit is lost, but its contract
// calls them "number". Here they become strings; whole numbers ("integer") stay numbers.
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import openapiTS, { astToString } from "openapi-typescript";
import ts from "typescript";

const source = new URL("../contracts/openapi.json", import.meta.url);
const target = fileURLToPath(new URL("../src/types/api.d.ts", import.meta.url));

const TEXT = ts.factory.createKeywordTypeNode(ts.SyntaxKind.StringKeyword);
const NULL = ts.factory.createLiteralTypeNode(ts.factory.createNull());

const nodes = await openapiTS(source, {
  defaultNonNullable: false,
  transform: (schema) => schema.type !== "number" ? undefined
    : schema.nullable ? ts.factory.createUnionTypeNode([TEXT, NULL]) : TEXT,
});
const text = `// Made by "npm run api:types". Do not edit.\n${astToString(nodes)}`;

if (process.argv.includes("--check")) {
  if (await readFile(target, "utf8") !== text) {
    console.error("src/types/api.d.ts is out of date. Run: npm run api:types");
    process.exit(1);
  }
} else {
  await writeFile(target, text);
  console.log(`Wrote ${target}`);
}
