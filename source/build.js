import { build } from "esbuild";
import fs from "node:fs";
const js = await build({
  entryPoints: ["client.js"],
  bundle: true,
  minify: true,
  write: false,
  legalComments: "inline",
});
fs.writeFileSync(
  "../game/index.html",
  fs
    .readFileSync("index.html", "utf8")
    .replace("/*APP*/", () =>
      js.outputFiles[0].text.replaceAll("</script", "<\\/script"),
    ),
);
await build({
  entryPoints: ["server.js"],
  bundle: true,
  platform: "node",
  outfile: "../game/server.cjs",
  external: ["bufferutil", "utf-8-validate"],
});
for (let name of ["three", "ws"])
  fs.copyFileSync(
    "node_modules/" + name + "/LICENSE",
    "../game/LICENSE-" + name,
  );
