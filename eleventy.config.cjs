const Image = require("@11ty/eleventy-img");
const slugify = require("slugify");

module.exports = function(eleventyConfig) {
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

  // Transliteration slug filter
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

  // Pass-through copies
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/fonts": "fonts" });
  eleventyConfig.addPassthroughCopy({ "src/assets/svg/sprite.svg": "assets/svg/sprite.svg" });
  eleventyConfig.addPassthroughCopy({ "pdf-images": "pdf-images" });
  eleventyConfig.addPassthroughCopy({ "src/admin": "admin" });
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