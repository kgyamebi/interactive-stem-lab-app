import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";
import CleanCSS from "clean-css";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "assets");

async function files(dir, suffix) {
    const found = [];
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            found.push(...await files(path, suffix));
        } else if (entry.name.endsWith(suffix) && !entry.name.endsWith(".min" + suffix)) {
            found.push(path);
        }
    }
    return found;
}

const css = new CleanCSS({ level: 2, sourceMap: false, rebase: false });
for (const path of await files(join(root, "css"), ".css")) {
    const source = await readFile(path, "utf8");
    const out = css.minify(source);
    if (out.errors.length > 0) {
        throw new Error(out.errors.join("\n"));
    }
    await writeFile(path.replace(/\.css$/, ".min.css"), out.styles);
}

for (const path of await files(join(root, "js"), ".js")) {
    const source = await readFile(path, "utf8");
    const out = await transform(source, {
        minify: true,
        legalComments: "none",
        sourcemap: false,
        target: "es2018",
        charset: "utf8",
    });
    await writeFile(path.replace(/\.js$/, ".min.js"), out.code);
    const digest = createHash("sha256").update(out.code).digest("hex").slice(0, 12);
    process.stdout.write(relative(root, path) + " " + digest + "\n");
}
