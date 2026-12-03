import prettier from "prettier";
import rssPlugin from "@11ty/eleventy-plugin-rss";
import footnote_plugin from "markdown-it-footnote";
import mmdcitation_plugin from "./src/assets/script/markdown-it-mmdcitation.js";

export default async function (config) {
  config.addPassthroughCopy("./src/assets");
  config.addWatchTarget("./src/assets");

  config.setInputDirectory("src");
  config.setIncludesDirectory("includes");
  config.setOutputDirectory("build");
  config.setTemplateFormats(["html", "njk", "md"]);
  config.amendLibrary("md", (mdLib) => mdLib.use(footnote_plugin));
  config.amendLibrary("md", (mdLib) => mdLib.use(mmdcitation_plugin));

  config.addTransform("prettier", (content, outputPath) =>
    outputPath.endsWith(".html")
      ? prettier.format(content, { parser: "html" })
      : content,
  );
  config.addCollection("menu", (collection) =>
    collection.getFilteredByGlob(["*/*.md", "*/*.html"]),
  );
  config.addShortcode("year", () => `${new Date().getFullYear()}`);
  config.addGlobalData("layout", "base.njk");

  config.addPlugin(rssPlugin);
}
