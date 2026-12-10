"use strict";

const { copyFile, mkdir, readFile, rm } = require("node:fs/promises");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const outputDirectory = path.join(root, "dist");
const assets = ["index.html", "styles.css", "script.js"];

async function build() {
  const html = await readFile(path.join(root, "index.html"), "utf8");

  if (!html.includes('href="./styles.css"') || !html.includes('src="./script.js"')) {
    throw new Error("index.html must reference the local CSS and JavaScript assets.");
  }

  await rm(outputDirectory, { recursive: true, force: true });
  await mkdir(outputDirectory, { recursive: true });
  await Promise.all(assets.map(function (asset) {
    return copyFile(path.join(root, asset), path.join(outputDirectory, asset));
  }));

  console.log(`Static build complete: ${assets.length} files copied to dist/.`);
}

build().catch(function (error) {
  console.error(error.message);
  process.exitCode = 1;
});
