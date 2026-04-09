/**
 * Shared HTML → PDF conversion via Puppeteer.
 */

const puppeteer = require("puppeteer");

/**
 * Convert an HTML string to a PDF file.
 *
 * @param {string} html       Full HTML document string
 * @param {string} outputPath Path for the output PDF
 * @param {object} opts       Puppeteer PDF options override
 */
async function htmlToPdf(html, outputPath, opts = {}) {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });

    const defaults = {
      path: outputPath,
      format: "Letter",
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
    };

    await page.pdf({ ...defaults, ...opts });
    console.log(`PDF saved: ${outputPath}`);
  } finally {
    await browser.close();
  }
}

/**
 * Convert HTML slides to a landscape PDF (16:9 slides).
 */
async function slidesToPdf(html, outputPath) {
  return htmlToPdf(html, outputPath, {
    width: "13.333in",
    height: "7.5in",
    format: undefined,
    landscape: false,
  });
}

module.exports = { htmlToPdf, slidesToPdf };
