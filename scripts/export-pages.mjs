// Builds the browse-only copy for GitHub Pages in a throwaway folder, so the real app is untouched.
import { execSync } from "node:child_process";
import { appendFileSync, constants, cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const root = process.cwd();
const tmp = path.join(root, ".pages-build");
const base = process.env.BASE_PATH ?? "/alto-musicals";
const at = (p) => path.join(tmp, p);
const rewrite = (p, from, to) => {
  const s = readFileSync(at(p), "utf8");
  if (!s.includes(from)) throw new Error(`${p}: expected ${from}`);
  writeFileSync(at(p), s.replace(from, to));
};

rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp);
for (const f of ["src", "public", "seed", "node_modules", "package.json", "tsconfig.json", "data"]) {
  if (existsSync(f)) cpSync(f, at(f), { recursive: true, verbatimSymlinks: true, mode: constants.COPYFILE_FICLONE });
}
writeFileSync(at("next.config.mjs"), `export default { output: "export", basePath: ${JSON.stringify(base)}, trailingSlash: true,
  turbopack: { root: ${JSON.stringify(tmp)} } };\n`);

// Everything that needs a server goes.
for (const p of ["src/app/admin", "src/app/media", "src/app/(site)/cart", "src/app/(site)/checkout/page.tsx", "src/app/(site)/order"]) {
  rmSync(at(p), { recursive: true, force: true });
}
// The components still import these two; give them stand-ins that are not server actions.
writeFileSync(at("src/app/(site)/checkout/actions.ts"),
  `export async function placeOrder(..._: unknown[]): Promise<{ token: string } | { codeSent: true } | { error: string }> { return { error: "Preview only." }; }\n`);
writeFileSync(at("src/app/(site)/visit/actions.ts"),
  `export type CallbackState = { error?: string; sent?: string };\nexport async function requestCallback(s: CallbackState, _: FormData): Promise<CallbackState> { return s; }\n`);
// The admin form imports a type from the deleted actions.
rmSync(at("src/components/admin-form.tsx"), { force: true });
rmSync(at("src/components/product-form.tsx"), { force: true });

rewrite("src/app/layout.tsx", 'export const dynamic = "force-dynamic";', "");
rewrite("src/app/layout.tsx", "export const metadata: Metadata = {", "export const metadata: Metadata = {\n  robots: { index: false }, // a preview must not compete with the shop's own site");
appendFileSync(at("src/app/(site)/p/[slug]/page.tsx"),
  `\nexport const generateStaticParams = () => search({}).map((p) => ({ slug: p.slug }));\n`);

const env = { ...process.env, NEXT_PUBLIC_STATIC: "1", NEXT_PUBLIC_BASE_PATH: base, DATA_DIR: at("data") };
execSync("npx next build", { cwd: tmp, env, stdio: "inherit" });

// Pictures live in the database; write out the ones the pages can show.
const db = new DatabaseSync(at("data/alto.db"));
mkdirSync(at("out/media"), { recursive: true });
for (const m of db.prepare("SELECT id, data FROM media").all()) writeFileSync(at(`out/media/${m.id}.webp`), m.data);
db.close();
writeFileSync(at("out/.nojekyll"), ""); // or Pages drops the _next folder

rmSync("out", { recursive: true, force: true });
cpSync(at("out"), "out", { recursive: true });
rmSync(tmp, { recursive: true, force: true });
console.log("Static copy written to out/");
