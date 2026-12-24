import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const inputDirectory = path.resolve("assets/images/source");
const outputDirectory = path.resolve("assets/images/site");
const shareDirectory = path.resolve("assets/images/og");
const brandDirectory = path.resolve("assets/images/brand");
const logoPath = path.join(brandDirectory, "everest-logo.png");
const heroPath = path.join(inputDirectory, "hero-elevator.png");

// The 1200x630 size that social networks expect for link previews.
const SHARE_WIDTH = 1200;
const SHARE_HEIGHT = 630;

await mkdir(outputDirectory, { recursive: true });
await mkdir(shareDirectory, { recursive: true });

// 1. Site images: WebP for the page, plus a JPEG share image for each page that uses one.
const sourceImages = (await readdir(inputDirectory)).filter((file) =>
  file.endsWith(".png"),
);

await Promise.all(
  sourceImages.map(async (file) => {
    const name = file.replace(/\.png$/i, "");
    const source = path.join(inputDirectory, file);
    await sharp(source)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toFile(path.join(outputDirectory, `${name}.webp`));
    await sharp(source)
      .resize(SHARE_WIDTH, SHARE_HEIGHT, { fit: "cover", position: "centre" })
      .jpeg({ quality: 84 })
      .toFile(path.join(shareDirectory, `${name}.jpg`));
  }),
);

// 2. Brand mark and icons. The full logo is a tall lockup (triangle, wordmark,
//    triangle), which is unreadable at icon sizes, so the two triangles are
//    restacked on a square canvas.
const { data: logoPixels, info: logo } = await sharp(logoPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

function triangleBounds(yFrom, yTo) {
  let left = logo.width;
  let top = logo.height;
  let right = 0;
  let bottom = 0;
  for (let y = yFrom; y < yTo; y++) {
    for (let x = 0; x < logo.width; x++) {
      const offset = (y * logo.width + x) * 4;
      const [red, green, blue, alpha] = logoPixels.subarray(offset, offset + 4);
      if (alpha > 128 && red > 200 && green < 90 && blue < 90) {
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
  }
  if (right <= left) throw new Error(`No red triangle found in ${logoPath} between rows ${yFrom} and ${yTo}`);
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

const TRIANGLE_HEIGHT = 240;
const MARK_PADDING = 16;
const MARK_GAP = 26;

async function triangle(bounds) {
  const image = await sharp(logoPath)
    .extract(bounds)
    .resize({ height: TRIANGLE_HEIGHT })
    .png()
    .toBuffer();
  return { image, ...(await sharp(image).metadata()) };
}

const upperBounds = triangleBounds(0, Math.floor(logo.height / 2));
const lowerBounds = triangleBounds(Math.floor(logo.height / 2), logo.height);
const upper = await triangle(upperBounds);
const lower = await triangle(lowerBounds);

// The mark is cropped to its content so it renders at a useful size in the header.
const markSize = {
  width: Math.max(upper.width, lower.width) + 2 * MARK_PADDING,
  height: upper.height + MARK_GAP + lower.height + 2 * MARK_PADDING,
};
const markPath = path.join(brandDirectory, "everest-mark.png");
await sharp({
  create: { ...markSize, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .composite([
    {
      input: upper.image,
      left: Math.round((markSize.width - upper.width) / 2),
      top: MARK_PADDING,
    },
    {
      input: lower.image,
      left: Math.round((markSize.width - lower.width) / 2),
      top: MARK_PADDING + upper.height + MARK_GAP,
    },
  ])
  .png({ compressionLevel: 9 })
  .toFile(markPath);

const mark = await sharp(markPath).png().toBuffer();
const peak = await sharp(logoPath).extract(upperBounds).png().toBuffer();
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function squareIcon(input, background, size, file) {
  // The shape is fitted inside 84% of the canvas so it keeps some breathing room.
  const inner = Math.round(size * 0.84);
  const inset = await sharp(input)
    .resize(inner, inner, { fit: "contain", background: TRANSPARENT })
    .png()
    .toBuffer();
  const { width, height } = await sharp(inset).metadata();
  await sharp({ create: { width: size, height: size, channels: 4, background } })
    .composite([{ input: inset, left: (size - width) >> 1, top: (size - height) >> 1 }])
    .flatten({ background })
    .png({ compressionLevel: 9 })
    .toFile(path.join(brandDirectory, file));
}

// Tab icons use the single upper triangle: at 16px and 32px the full pair of
// triangles merges into an unreadable shape. Home-screen icons show the full mark
// and are opaque, because iOS and Android paint transparent areas black.
await squareIcon(peak, TRANSPARENT, 32, "favicon-32x32.png");
await squareIcon(peak, TRANSPARENT, 16, "favicon-16x16.png");
await squareIcon(mark, WHITE, 180, "apple-touch-icon.png");
await squareIcon(mark, WHITE, 192, "icon-192.png");
await squareIcon(mark, WHITE, 512, "icon-512.png");

// 3. Default share image: the logo on a light panel beside the hero photograph.
// The wordmark is part of the logo image, so no fonts are needed at build time.
const shareLogo = await sharp(logoPath).resize({ height: 440 }).png().toBuffer();
const shareLogoSize = await sharp(shareLogo).metadata();
const panelWidth = 540;
const photoWidth = SHARE_WIDTH - panelWidth;
const fade = Buffer.from(
  `<svg width="220" height="${SHARE_HEIGHT}"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>` +
    `</linearGradient></defs><rect width="220" height="${SHARE_HEIGHT}" fill="url(#g)"/></svg>`,
);

await sharp({
  create: { width: SHARE_WIDTH, height: SHARE_HEIGHT, channels: 3, background: "#ffffff" },
})
  .composite([
    { input: await sharp(heroPath).resize(photoWidth, SHARE_HEIGHT, { fit: "cover" }).jpeg().toBuffer(), left: panelWidth, top: 0 },
    { input: fade, left: panelWidth, top: 0 },
    {
      input: shareLogo,
      left: Math.round((panelWidth - shareLogoSize.width) / 2),
      top: Math.round((SHARE_HEIGHT - shareLogoSize.height) / 2),
    },
  ])
  .jpeg({ quality: 86 })
  .toFile(path.join(shareDirectory, "og-default.jpg"));

console.log(
  `Optimized ${sourceImages.length} local site images, ${sourceImages.length} share images, the default share image, and the brand mark and icons.`,
);
