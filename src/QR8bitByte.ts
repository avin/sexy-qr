import { QRMode } from './QRMode.js';
import { encodeUTF8 } from './utils.js';

export class QR8bitByte {
  mode = QRMode.MODE_8BIT_BYTE;

  data: string;

  parsedData: Uint8Array;

  constructor(data: string) {
    this.data = data;
    this.parsedData = encodeUTF8(data);
  }

  getLength() {
    return this.parsedData.length;
  }

  write(buffer) {
    for (const byte of this.parsedData) {
      buffer.put(byte, 8);
    }
  }
}
