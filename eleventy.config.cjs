const Image = require("@11ty/eleventy-img");
const slugify = require("slugify");
const htmlmin = require("html-minifier-terser");
const CleanCSS = require("clean-css");
const fs = require("fs");

async function imageShortcode(src, alt, classes) {
  if (alt === undefined) {
    throw new Error(`Missing \`alt\` on responsiveimage from: ${src}`);
  }

  let metadata = await Image(src, {
    widths: [400, 800, 1200],
    formats: ["webp", "jpeg"],
    urlPath: "/assets/img/",
    outputDir: "./_site/assets/img/"
  });

  let imageAttributes = {
    alt,
    sizes: "(max-width: 800px) 100vw, 800px",
    loading: "lazy",
    decoding: "async",
    class: classes
  };

  return Image.generateHTML(metadata, imageAttributes);
}

module.exports = function(eleventyConfig) {
  eleventyConfig.addGlobalData("NODE_ENV", process.env.NODE_ENV);
  // Collections
  eleventyConfig.addCollection("defenders", api => api.getFilteredByGlob("src/content/defenders/*.md"));
  eleventyConfig.addCollection("defendersByHromada", api => {
    const items = api.getFilteredByGlob("src/content/defenders/*.md");
    const byHromada = {};
    items.forEach(item => {
      const h = item.data.hromada || "Інші";
      if (!byHromada[h]) byHromada[h] = [];
      byHromada[h].push(item);
    });
    return byHromada;
  });

  // Shortcodes
  eleventyConfig.addAsyncShortcode("image", imageShortcode);

  // Filters
  eleventyConfig.addFilter("inlineCss", (path) => {
    let cssPath = path.replace(/^\/+/, '');
    let css = fs.readFileSync(cssPath, 'utf8');
    return new CleanCSS({}).minify(css).styles;
  });

  eleventyConfig.addFilter("slugify", str => slugify(str, { lower: true, locale: "uk" }));

  // Date formatting - handles DD-MM-YYYY format
  eleventyConfig.addFilter("dateUA", (dateStr) => {
    if (!dateStr) return "";
    // Parse DD-MM-YYYY format
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const d = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
      return d.toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });
    }
    const d = new Date(dateStr);
    return d.toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });
  });

  eleventyConfig.addFilter("dateISO", (dateStr) => {
    if (!dateStr) return "";
    // Parse DD-MM-YYYY format
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    const d = new Date(dateStr);
    return d.toISOString().split('T')[0];
  });

  // Minify HTML & CSS
  if (process.env.NODE_ENV === "production") {
    eleventyConfig.addTransform("htmlmin", function(content) {
      if (this.page.outputPath && this.page.outputPath.endsWith(".html") && !this.page.outputPath.includes("admin")) {
        let minified = htmlmin.minify(content, {
          useShortDoctype: true,
          removeComments: true,
          collapseWhitespace: true
        });
        return minified;
      }
      return content;
    });

    eleventyConfig.addFilter("cssmin", function(code) {
      return new CleanCSS({}).minify(code).styles;
    });
  }

  // Pass-through copies
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/fonts": "fonts" });
  eleventyConfig.addPassthroughCopy({ "src/assets/svg/sprite.svg": "assets/svg/sprite.svg" });
  eleventyConfig.addPassthroughCopy({ "pdf-images": "pdf-images" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
  eleventyConfig.addPassthroughCopy({ "src/_headers": "_headers" });
  eleventyConfig.addPassthroughCopy({ "public": "/" });

  // Watch targets
  eleventyConfig.addWatchTarget("src/_includes/");
  eleventyConfig.addWatchTarget("src/assets/");
  eleventyConfig.addWatchTarget("src/fonts/");

  // Template formats
  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md", "html", "json"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};