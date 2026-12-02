// Test-only module resolution so Node can run the Next.js route directly:
// "@/x" → src/x(.ts|.tsx), extension-less relative imports → .ts, "next/server" → next/server.js.
import { registerHooks } from "node:module";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const tryFile = (base) => {
  for (const ext of ["", ".ts", ".tsx", "/index.ts"]) {
    const f = base + ext;
    if (existsSync(f) && statSync(f).isFile()) return pathToFileURL(f).href;
  }
  return null;
};

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith("@/")) {
      const hit = tryFile(path.join(root, "src", specifier.slice(2)));
      if (hit) return next(hit, context);
    }
    if (specifier === "next/server") return next("next/server.js", context);
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !path.extname(specifier) && context.parentURL?.startsWith("file:")) {
      const hit = tryFile(path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier));
      if (hit) return next(hit, context);
    }
    return next(specifier, context);
  },
});
