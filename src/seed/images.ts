import sharp from 'sharp'

export type Shape = 'bottle' | 'dropper' | 'jar' | 'pump' | 'spray' | 'tube'

const WIDTH = 900
const HEIGHT = 1080

/** Blank packaging: simple shapes with no brand, text or claim on them. */
const shapes: Record<Shape, (body: string, cap: string) => string> = {
  bottle: (body, cap) => `
    <rect x="385" y="210" width="130" height="110" rx="10" fill="${cap}"/>
    <path d="M330 400q0-70 70-80h100q70 10 70 80v440q0 40-40 40H370q-40 0-40-40z" fill="${body}"/>
    <rect x="330" y="510" width="240" height="210" fill="#fff" opacity=".75"/>`,
  dropper: (body, cap) => `
    <path d="M415 190q0-60 35-60t35 60v80h-70z" fill="#4b4550"/>
    <rect x="395" y="265" width="110" height="95" rx="8" fill="${cap}"/>
    <path d="M330 440q0-70 75-80h90q75 10 75 80v400q0 40-40 40H370q-40 0-40-40z" fill="${body}"/>
    <rect x="330" y="530" width="240" height="200" fill="#fff" opacity=".75"/>`,
  jar: (body, cap) => `
    <rect x="265" y="470" width="370" height="110" rx="16" fill="${cap}"/>
    <path d="M280 580h340v190q0 60-60 60H340q-60 0-60-60z" fill="${body}"/>
    <rect x="280" y="630" width="340" height="110" fill="#fff" opacity=".75"/>`,
  pump: (body, cap) => `
    <path d="M345 185h125q20 0 20 20v30h-30v-12H345q-18 0-18-19t18-19z" fill="${cap}"/>
    <rect x="437" y="225" width="26" height="80" fill="${cap}"/>
    <rect x="390" y="295" width="120" height="75" rx="8" fill="${cap}"/>
    <path d="M315 450q0-70 75-80h120q75 10 75 80v390q0 40-40 40H355q-40 0-40-40z" fill="${body}"/>
    <rect x="315" y="530" width="270" height="210" fill="#fff" opacity=".75"/>`,
  spray: (body, cap) => `
    <rect x="400" y="180" width="100" height="70" rx="12" fill="${cap}"/>
    <rect x="385" y="245" width="130" height="75" rx="8" fill="${cap}"/>
    <rect x="350" y="320" width="200" height="560" rx="44" fill="${body}"/>
    <rect x="350" y="480" width="200" height="230" fill="#fff" opacity=".75"/>`,
  tube: (body, cap) => `
    <path d="M305 200h290l-38 550H343z" fill="${body}"/>
    <rect x="300" y="180" width="300" height="34" rx="6" fill="${body}"/>
    <rect x="300" y="180" width="300" height="34" rx="6" fill="#000" opacity=".08"/>
    <rect x="345" y="750" width="210" height="130" rx="14" fill="${cap}"/>
    <path d="M321 400h258l-16 220H337z" fill="#fff" opacity=".75"/>`,
}

const bars = `
  <rect x="395" y="600" width="110" height="10" rx="5" fill="#646a66" opacity=".55"/>
  <rect x="415" y="626" width="70" height="8" rx="4" fill="#646a66" opacity=".35"/>`

const shade = `
  <linearGradient id="s" x1="0" x2="1">
    <stop offset="0" stop-color="#000" stop-opacity=".12"/>
    <stop offset=".25" stop-color="#fff" stop-opacity=".18"/>
    <stop offset=".7" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity=".16"/>
  </linearGradient>`

const toWebp = async (svg: string) => sharp(Buffer.from(svg)).webp({ quality: 85 }).toBuffer()

const packshot = (shape: Shape, body: string, cap: string) => `
  ${shapes[shape](body, cap)}
  ${shapes[shape]('url(#s)', 'url(#s)').replace(/fill="#fff"[^/]*/g, 'fill="none"')}
  ${shape === 'jar' ? `<g transform="translate(0 70)">${bars}</g>` : shape === 'tube' ? `<g transform="translate(0 -100)">${bars}</g>` : bars}`

/** Product on a transparent background, so the card colour shows through. */
export const productImage = (shape: Shape, body: string, cap: string) =>
  toWebp(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <defs>${shade}</defs>${packshot(shape, body, cap)}</svg>`,
  )

/** The same product standing in front of a plain coloured wall. */
export const sceneImage = (shape: Shape, body: string, cap: string, wall: string) =>
  toWebp(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
      <defs>${shade}</defs>
      <rect width="100%" height="100%" fill="${wall}"/>
      <rect y="820" width="100%" height="260" fill="#000" opacity=".07"/>
      <ellipse cx="470" cy="880" rx="210" ry="22" fill="#000" opacity=".16"/>
      ${packshot(shape, body, cap)}</svg>`,
  )

const leaf = (x: number, y: number, angle: number, size: number, color: string) =>
  `<path d="M0 0C${size * 0.35} ${-size * 0.38} ${size * 0.8} ${-size * 0.32} ${size} 0C${size * 0.8} ${size * 0.32} ${size * 0.35} ${size * 0.38} 0 0z" fill="${color}" transform="translate(${x} ${y}) rotate(${angle})"/>`

const branch = (x: number, y: number, angle: number, scale: number) => `
  <g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path d="M0 0Q180 30 380 0" fill="none" stroke="#33442f" stroke-width="6"/>
    ${[40, 100, 160, 220, 280, 335]
      .map(
        (at, index) =>
          leaf(at, 12, -58 + index * 4, 120 - index * 8, index % 2 ? '#5d7a45' : '#4b6639') +
          leaf(at, 14, 52 - index * 4, 112 - index * 8, index % 2 ? '#42592f' : '#547040'),
      )
      .join('')}
    ${leaf(380, 0, 0, 95, '#688850')}
  </g>`

/** Wide, dark banner: two plain bottles on the right, leaves behind them, space for text. */
export const bannerImage = (
  wall: [string, string, string] = ['#2c312f', '#3c4441', '#1f2322'],
  jar = '#574650',
  dropper = '#41323a',
) =>
  toWebp(`<svg xmlns="http://www.w3.org/2000/svg" width="2400" height="900">
    <defs>${shade}
      <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${wall[0]}"/><stop offset=".55" stop-color="${wall[1]}"/><stop offset="1" stop-color="${wall[2]}"/>
      </linearGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="26"/></filter>
    </defs>
    <rect width="2400" height="900" fill="url(#wall)"/>
    <g filter="url(#blur)" fill="#fff" opacity=".07">
      <path d="M300 0h170L-100 760v-230zM760 0h90L60 900h-160zM1250 0h230L620 900H420z"/>
    </g>
    <rect y="745" width="2400" height="155" fill="#181b1a" opacity=".75"/>
    ${branch(2440, 130, 168, 1.35)}${branch(2460, 420, 188, 1.25)}${branch(2080, -50, 118, 0.9)}${branch(2440, 660, 200, 1)}
    <ellipse cx="1700" cy="800" rx="210" ry="20" fill="#000" opacity=".45" filter="url(#blur)"/>
    <g transform="translate(1300 45) scale(.85)">${packshot('dropper', dropper, '#211c20')}</g>
    <g transform="translate(1105 300) scale(.55)">${packshot('jar', jar, '#2a2328')}</g>
  </svg>`)

export const offersBanner = () =>
  bannerImage(['#4a2c38', '#643f4b', '#311c25'], '#d9b7a4', '#efe0d0')

/** Three products side by side in front of a plain wall, with room around them for cropping. */
export const giftImage = () =>
  toWebp(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200">
    <defs>${shade}</defs>
    <rect width="1600" height="1200" fill="#efe6d3"/>
    <rect y="850" width="1600" height="350" fill="#000" opacity=".07"/>
    <g fill="#000" opacity=".14">
      <ellipse cx="520" cy="908" rx="190" ry="18"/><ellipse cx="850" cy="908" rx="190" ry="18"/><ellipse cx="1150" cy="908" rx="190" ry="18"/>
    </g>
    <g transform="translate(130 205) scale(.8)">${packshot('spray', '#efd5d9', '#d8c08c')}</g>
    <g transform="translate(435 120) scale(.9)">${packshot('dropper', '#c58f43', '#2d2730')}</g>
    <g transform="translate(755 250) scale(.79)">${packshot('jar', '#d9d2e4', '#41324d')}</g></svg>`)
