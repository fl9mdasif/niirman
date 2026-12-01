import timeline from "./timeline.json";
import { HERO_ALIGN } from "./chapters";

/** Where the opening picture sits on an upright phone. Mirrors `.hero-picture` in globals.css. */
const HEIGHT = 0.62; // of screen height
const MAX_HEIGHT_PER_WIDTH = 1.34; // keeps the whole villa inside the screen width
const CENTRE = 0.28; // horizontal point of the picture placed mid-screen
const TOP = 0.14;
const TOP_SHORT = 0.12; // screens up to 700px tall
const FADE_IN = 0.14;
const FADE_OUT = 0.8;

/**
 * Returns a painter for the opening frames on a portrait canvas: a soft full-screen wash of the
 * frame, then the frame itself exactly over the hero picture, faded at the top and bottom.
 */
export function createOpeningPainter(canvas: HTMLCanvasElement) {
  const band = document.createElement("canvas");
  const wash = document.createElement("canvas");
  wash.width = 18;
  wash.height = 32;

  return (context: CanvasRenderingContext2D, image: ImageBitmap, alpha: number) => {
    const { width: W, height: H } = canvas;
    const pictureH = Math.min(HEIGHT * H, MAX_HEIGHT_PER_WIDTH * W);
    const pictureW = pictureH / HERO_ALIGN.heroRatio;
    const left = W / 2 - CENTRE * pictureW;
    const top = (window.innerHeight <= 700 ? TOP_SHORT : TOP) * H;

    // The wash: shrunk to a few pixels, then stretched, which blurs it cheaply.
    const small = wash.getContext("2d")!;
    const cover = Math.max(wash.width / image.width, wash.height / image.height);
    small.drawImage(image, (wash.width - image.width * cover) / 2, 0, image.width * cover, image.height * cover);
    context.globalAlpha = alpha;
    context.drawImage(wash, 0, 0, W, H);

    const bandH = Math.ceil(pictureH);
    if (band.width !== W || band.height !== bandH) {
      band.width = W;
      band.height = bandH;
    }
    const layer = band.getContext("2d")!;
    layer.globalCompositeOperation = "source-over";
    layer.clearRect(0, 0, W, bandH);
    // Place the full 16:9 frame relative to the picture, then draw the slice this image holds.
    const frameW = pictureW / HERO_ALIGN.scale;
    const x = left - HERO_ALIGN.x * frameW + timeline.openingCrop.x * frameW;
    const y = -HERO_ALIGN.y * frameW;
    layer.drawImage(image, x, y, timeline.openingCrop.width * frameW, frameW * (9 / 16));
    const mask = layer.createLinearGradient(0, 0, 0, pictureH);
    mask.addColorStop(0, "transparent");
    mask.addColorStop(FADE_IN, "black");
    mask.addColorStop(FADE_OUT, "black");
    mask.addColorStop(1, "transparent");
    layer.globalCompositeOperation = "destination-in";
    layer.fillStyle = mask;
    layer.fillRect(0, 0, W, bandH);
    context.drawImage(band, 0, top);
  };
}
