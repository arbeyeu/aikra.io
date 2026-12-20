import { build } from "esbuild";
import { readFile } from "node:fs/promises";
export async function buildGradient(outfile = "public/gradient.js") {
  await build({
    entryPoints: ["components/background.js"],
    bundle: true,
    format: "esm",
    outfile,
    minify: true,
    legalComments: "eof",
    define: { "process.env.NODE_ENV": '"production"' },
    // The upstream loader preloads all environments. This site uses City exclusively.
    plugins: [
      {
        name: "local-city",
        setup(b) {
          b.onLoad(
            { filter: /@shadergradient[\\/]react[\\/]dist[\\/]chunk-.*\.mjs$/ },
            async ({ path }) => {
              const contents = await readFile(path, "utf8");
              if (contents.includes("city.hdr"))
                return {
                  contents: contents.replaceAll(/(dawn|lobby)\.hdr/g, "city.hdr"),
                  loader: "js",
                };
            },
          );
        },
      },
    ],
  });
  if (/(dawn|lobby)\.hdr/.test(await readFile(outfile, "utf8"))) {
    throw new Error("Gradient references an unavailable environment");
  }
}
if (import.meta.main) await buildGradient();
