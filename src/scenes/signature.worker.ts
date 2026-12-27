import { buildSignatureArt } from "./signatureArt";

export type SignatureJob = { signature: Uint8ClampedArray; logo: Uint8ClampedArray };

self.onmessage = ({ data }: MessageEvent<SignatureJob>) => {
    const art = buildSignatureArt(data.signature, data.logo);
    self.postMessage(art, { transfer: [art.index.buffer, art.rgba.buffer, art.appear.buffer] });
};
