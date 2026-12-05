// Read literal theme data without evaluating downloaded source.
import {parse} from "../sidecar/web/node_modules/@babel/parser/lib/index.js";
import fs from "node:fs";

const source = parse(fs.readFileSync(process.argv[2], "utf8"), {sourceType: "module", plugins: ["typescript"]});
function literal(node) {
  if (node.type === "StringLiteral" || node.type === "NumericLiteral") return String(node.value);
  if (node.type === "ObjectExpression") return Object.fromEntries(node.properties.map(p => {
    if (p.type !== "ObjectProperty" || p.computed || p.shorthand) throw new Error("Non-literal theme property");
    return [p.key.name ?? p.key.value, literal(p.value)];
  }));
  throw new Error("Non-literal theme value: " + node.type);
}
let presets;
for (const statement of source.program.body) {
  const vars = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
  if (vars?.type !== "VariableDeclaration") continue;
  for (const decl of vars.declarations) {
    if (decl.id.name === "defaultPresets") presets = literal(decl.init);
  }
}
if (!presets || !Object.keys(presets).length) throw new Error("Missing defaultPresets");
process.stdout.write(JSON.stringify(presets));
