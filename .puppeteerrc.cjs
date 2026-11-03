/** Chrome download cache kept in the repo so a deploy ships the browser with it. */
module.exports = {
  cacheDirectory: require("node:path").join(__dirname, ".cache", "puppeteer"),
};
