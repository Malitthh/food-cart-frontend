// Colour maths for the theme: OKLCH in, sRGB hex out.

const toLinear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const toGamma = (value) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

function linearFromHex(hex) {
  return [1, 3, 5].map((start) => toLinear(Number.parseInt(hex.slice(start, start + 2), 16) / 255));
}

function linearFromOklch(lightness, chroma, hue) {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

const luminance = ([red, green, blue]) => 0.2126 * red + 0.7152 * green + 0.0722 * blue;

/** WCAG contrast between two hex colours, from 1 to 21. */
export function contrast(first, second) {
  const [low, high] = [first, second].map((hex) => luminance(linearFromHex(hex))).sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
}

/** A tone runs from 0 (black) to 100 (white) by perceived lightness, like the tones of Material 3. */
const luminanceOfTone = (tone) => (tone > 8 ? ((tone + 16) / 116) ** 3 : tone / 903.3);

/** The hex colour with this hue at this tone. Chroma gives way when a screen cannot show it. */
export function colourAt({ hue, chroma }, tone) {
  if (tone >= 100) return '#ffffff';
  const goal = luminanceOfTone(tone);
  for (let allowed = chroma; allowed >= 0; allowed -= 0.002) {
    let [low, high] = [0, 1];
    for (let step = 0; step < 24; step++) {
      const middle = (low + high) / 2;
      if (luminance(linearFromOklch(middle, allowed, hue)) < goal) low = middle;
      else high = middle;
    }
    const channels = linearFromOklch(low, allowed, hue);
    if (channels.every((value) => value > -0.0005 && value < 1.0005)) {
      const bytes = channels.map((value) => Math.round(toGamma(Math.min(1, Math.max(0, value))) * 255));
      return `#${bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`;
    }
  }
  return colourAt({ hue, chroma: 0 }, tone);
}
