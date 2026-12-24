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

// 2. Icons. Every icon carries the complete company logo, as the first version of
//    the site did. The logo is tall, so each icon fits it by height and centres it.
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function logoIcon(background, size, fill, file) {
  const height = Math.round(size * fill);
  const logo = await sharp(logoPath).resize({ height, kernel: "lanczos3" }).png().toBuffer();
  const { width } = await sharp(logo).metadata();
  let icon = sharp({ create: { width: size, height: size, channels: 4, background } }).composite([
    { input: logo, left: (size - width) >> 1, top: (size - height) >> 1 },
  ]);
  // Opaque icons are flattened so that they carry no transparency at all. Tab icons
  // are not: flattening a transparent canvas turns it black.
  if (background.alpha === 1) icon = icon.flatten({ background });
  await icon.png({ compressionLevel: 9 }).toFile(path.join(brandDirectory, file));
}

// Tab icons give the logo the full height of the canvas, because at 16 px and
// 32 px it needs every pixel. Home-screen icons keep a margin and are opaque,
// because iOS and Android paint transparent areas black.
await logoIcon(TRANSPARENT, 32, 1, "favicon-32x32.png");
await logoIcon(TRANSPARENT, 16, 1, "favicon-16x16.png");
await logoIcon(WHITE, 180, 0.86, "apple-touch-icon.png");
await logoIcon(WHITE, 192, 0.86, "icon-192.png");
await logoIcon(WHITE, 512, 0.86, "icon-512.png");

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
  `Optimized ${sourceImages.length} local site images, ${sourceImages.length} share images, the default share image, and the icons.`,
);
