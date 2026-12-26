import { QRCode, QRSvg, QRSvgPresets } from 'sexy-qr';
import type { CornerContext } from 'sexy-qr';

const qrCode = new QRCode({ content: 'https://avin.github.io/sexy-qr', ecl: 'M' });

export const qrSvg = new QRSvg(qrCode, {
  size: 380,
  // Fails with TS7006 when the exported types resolve to `any`.
  resolveCornerRadius: (cornerCtx) => cornerCtx.defaultRadius,
});

export const radius = (cornerCtx: CornerContext): number => cornerCtx.defaultRadius;

// @ts-expect-error QRCode must not be `any`
export const codeIsTyped: symbol = QRCode;
// @ts-expect-error QRSvg must not be `any`
export const svgIsTyped: symbol = QRSvg;
// @ts-expect-error QRSvgPresets must not be `any`
export const presetsAreTyped: symbol = QRSvgPresets;
