// Draws the site's icons from the "J" mark: run `node scripts/make-favicon.mjs` after changing it.
// The J is Unbounded ExtraBold, white on the Aurora gradient, turned into a path so it needs no font.
import { readFileSync, writeFileSync } from 'node:fs';
import satori from 'satori';
import sharp from 'sharp';

const font = readFileSync('node_modules/@fontsource/unbounded/files/unbounded-latin-800-normal.woff');
const gradient = 'linear-gradient(135deg, #7b5cff 0%, #3d6bff 55%, #00b8a9 100%)';

// rounded: true for the browser tab; false for the phone icon, which the phone rounds itself.
const mark = (size, rounded) => ({
  type: 'div',
  props: {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      borderRadius: rounded ? size * 0.24 : 0,
      backgroundImage: gradient,
      color: '#ffffff',
      fontFamily: 'Unbounded',
      fontWeight: 800,
      fontSize: size * 0.62,
      lineHeight: 1,
    },
    children: 'J',
  },
});

const draw = (size, rounded) =>
  satori(mark(size, rounded), { width: size, height: size, fonts: [{ name: 'Unbounded', data: font, weight: 800, style: 'normal' }] });

writeFileSync('public/favicon.svg', `${await draw(64, true)}\n`);
await sharp(Buffer.from(await draw(180, false))).png().toFile('public/apple-touch-icon.png');
console.log('Wrote public/favicon.svg and public/apple-touch-icon.png');
