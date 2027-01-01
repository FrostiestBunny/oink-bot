const { createCanvas } = require('@napi-rs/canvas');
const GIFEncoder = require('gif-encoder-2');
const { GifReader } = require('omggif');
const fs = require('node:fs');

const renderGif = async (inputPath, drawCallback, options = {}) => {
  const gifBuffer = fs.readFileSync(inputPath);
  const reader = new GifReader(gifBuffer);
  const { width, height } = reader;
  const totalFrames = reader.numFrames();

  const rawCanvas = createCanvas(width, height);
  const rawCtx = rawCanvas.getContext('2d');
  const rawImageData = rawCtx.createImageData(width, height);

  const accumCanvas = createCanvas(width, height);
  const accumCtx = accumCanvas.getContext('2d');

  const outCanvas = createCanvas(width, height);
  const outCtx = outCanvas.getContext('2d');

  const firstFrameInfo = reader.frameInfo(0);
  const encoder = new GIFEncoder(
    width,
    height,
    options.algorithm || 'neuquant',
    options.optimiser ?? true
  );
  encoder.start();
  encoder.setRepeat(options.repeat ?? 0);
  if (options.fps) {
    encoder.setFrameRate(options.fps);
  } else {
    encoder.setDelay(options.delay ?? firstFrameInfo.delay * 10);
  }
  encoder.setTransparent(0x000000);
  if (options.quality) {
    encoder.setQuality(options.quality === 100 ? 1 : options.quality);
  }

  for (let i = 0; i < totalFrames; i++) {
    const info = reader.frameInfo(i);

    let savedImageData = null;
    if (info.disposal === 3) {
      savedImageData = accumCtx.getImageData(0, 0, width, height);
    }

    rawImageData.data.fill(0);
    reader.decodeAndBlitFrameRGBA(i, rawImageData.data);
    rawCtx.putImageData(rawImageData, 0, 0);
    accumCtx.drawImage(rawCanvas, 0, 0);

    outCtx.globalCompositeOperation = 'source-over';
    outCtx.clearRect(0, 0, width, height);
    outCtx.drawImage(accumCanvas, 0, 0);

    await drawCallback(outCtx, width, height, totalFrames, i + 1);
    encoder.addFrame(outCtx);

    if (info.disposal === 2) {
      accumCtx.clearRect(info.x, info.y, info.width, info.height);
    } else if (info.disposal === 3 && savedImageData) {
      accumCtx.putImageData(savedImageData, 0, 0);
    }
  }

  encoder.finish();
  return encoder.out.getData();
};

const loadTarotDeck = async () => {
  // uses the open source repo https://github.com/metabismuth/tarot-json
  const CDN_BASE = 'https://cdn.jsdelivr.net/gh/metabismuth/tarot-json@master';
  const res = await fetch(`${CDN_BASE}/tarot-images.json`);
  const data = await res.json();

  return data.cards.map((card) => ({
    ...card,
    imageUrl: `${CDN_BASE}/cards/${card.img}`,
  }));
};

module.exports = { renderGif, loadTarotDeck };
