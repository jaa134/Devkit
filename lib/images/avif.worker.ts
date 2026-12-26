import init from "@jsquash/avif/codec/enc/avif_enc.js";
import { defaultOptions } from "@jsquash/avif/meta.js";

self.onmessage = async ({ data }) => {
  try {
    const codec = await init();
    const { width, height, pixels, quality } = data;
    const result = codec.encode(pixels, width, height, { ...defaultOptions, speed: 8, quality });
    if (!result?.length) throw Error("No encoded data");
    self.postMessage({ bytes: result });
  } catch {
    self.postMessage({ error: "AVIF encoding failed. Try smaller dimensions." });
  }
};
