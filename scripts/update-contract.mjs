// Copies the API contract from the backend folder into this repo.
// Usage: npm run api:update            (backend in ../clayox_backend)
//        CONTRACT=/path/openapi.json npm run api:update
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const target = fileURLToPath(new URL("../contracts/openapi.json", import.meta.url));
const source = process.env.CONTRACT
  ?? fileURLToPath(new URL("../../clayox_backend/docs/openapi.json", import.meta.url));

const text = await readFile(source, "utf8");
if (!JSON.parse(text).paths) throw new Error(`${source} is not an OpenAPI file`);
await writeFile(target, text);
console.log(`Copied ${source}`);
