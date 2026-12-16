import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { formatDate } from './writing';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

export interface OgCard {
  title: string;
  date: Date;
  minutes: number;
}

interface Node {
  type: string;
  props: { style?: Record<string, string | number>; src?: string; width?: number; height?: number; children?: Node | Node[] | string };
}

// Paths are taken from the project root, since the build bundles this module into another folder.
const root = process.cwd();
const resolve = createRequire(join(root, 'package.json')).resolve;
const fontFile = (path: string) => readFileSync(resolve(path));

const fonts = [
  { name: 'Unbounded', data: fontFile('@fontsource/unbounded/files/unbounded-latin-700-normal.woff'), weight: 700 as const, style: 'normal' as const },
  { name: 'Figtree', data: fontFile('@fontsource/figtree/files/figtree-latin-500-normal.woff'), weight: 500 as const, style: 'normal' as const },
  { name: 'Figtree', data: fontFile('@fontsource/figtree/files/figtree-latin-600-normal.woff'), weight: 600 as const, style: 'normal' as const },
];

const avatar = `data:image/png;base64,${readFileSync(join(root, 'src/assets/avatar.png')).toString('base64')}`;

/** Title size in pixels: smaller for longer titles, so every title fits in at most three lines. */
export function ogTitleSize(title: string): number {
  if (title.length <= 30) return 84;
  if (title.length <= 60) return 68;
  return 56;
}

const div = (style: Record<string, string | number>, children?: Node | Node[] | string): Node => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});

const glow = (color: string, left: number, top: number, width: number, height: number): Node =>
  div({
    position: 'absolute',
    left,
    top,
    width,
    height,
    backgroundImage: `radial-gradient(closest-side, ${color}, rgba(13, 10, 28, 0))`,
  });

function card({ title, date, minutes }: OgCard): Node {
  const fill = { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 };
  return div({ position: 'relative', width: OG_WIDTH, height: OG_HEIGHT, backgroundColor: '#0d0a1c' }, [
    div(fill, [
      glow('rgba(123, 92, 255, 0.7)', -160, 40, 900, 620),
      glow('rgba(0, 184, 169, 0.55)', 640, -220, 760, 560),
      glow('rgba(61, 107, 255, 0.55)', 420, 330, 720, 480),
    ]),
    div(
      {
        ...fill,
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 84px 60px',
        color: '#eeeaff',
        fontFamily: 'Figtree',
      },
      [
        div({ alignItems: 'center', gap: 22 }, [
          div(
            {
              width: 76,
              height: 76,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              backgroundImage: 'linear-gradient(135deg, #7b5cff, #3d6bff 55%, #00b8a9)',
            },
            { type: 'img', props: { src: avatar, width: 68, height: 68, style: { borderRadius: '50%' } } },
          ),
          div({ fontSize: 32, fontWeight: 600 }, 'James Carman'),
        ]),
        div(
          {
            fontFamily: 'Unbounded',
            fontWeight: 700,
            fontSize: ogTitleSize(title),
            lineHeight: 1.1,
            letterSpacing: '-0.03em',
            maxWidth: 1032,
          },
          title,
        ),
        div({ justifyContent: 'space-between', fontSize: 28, fontWeight: 500, color: '#c9c3ea' }, [
          div({}, `${formatDate(date)} · ${minutes} min read`),
          div({ fontWeight: 600, color: '#eeeaff' }, 'jwcarman.org'),
        ]),
      ],
    ),
  ]);
}

/** Renders a post's link-preview card as a 1200 by 630 PNG. */
export async function renderOgImage(post: OgCard): Promise<Buffer> {
  const svg = await satori(card(post) as Parameters<typeof satori>[0], { width: OG_WIDTH, height: OG_HEIGHT, fonts });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
