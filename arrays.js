import { clamp, wrap } from './utils.js';

export class PixelArray {
    constructor(imageData) {
        this.imageData = imageData;
        this.data = imageData.data;
        this.width = imageData.width;
        this.height = imageData.height;
        this.ints = new Int32Array(this.data.buffer);
    }

    get(x, y) {
        const i = 4 * (y * this.width + x);
        return [
            this.data[i + 0],
            this.data[i + 1],
            this.data[i + 2],
            this.data[i + 3]
        ]
    }

    set(x, y, r, g, b, a) {
        const i = 4 * (y * this.width + x);
        this.data[i + 0] = r;
        this.data[i + 1] = g;
        this.data[i + 2] = b;
        this.data[i + 3] = a;
    }

    setr(x, y, r) {
        this.data[4 * (y * this.width + x) + 0] = r;
    }

    setg(x, y, g) {
        this.data[4 * (y * this.width + x) + 1] = g;
    }

    setb(x, y, b) {
        this.data[4 * (y * this.width + x) + 2] = b;
    }

    seta(x, y, a) {
        this.data[4 * (y * this.width + x) + 3] = a;
    }

    get32(x, y) {
        return this.ints[y * this.width + x];
    }

    set32(x, y, i) {
        this.ints[y * this.width + x] = i;
    }

    export() {
        return this.imageData;
    }
}

export class Float2DBuffer {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.array = new Float32Array(width * height);
    }

    get(i, j) {
        return this.array[j * this.width + i];
    }

    set(i, j, f) {
        this.array[j * this.width + i] = f;
    }

    export() {
        return this.array;
    }

    sample(x, y) {
        x = clamp(x, 0, this.width - 1);
        y = clamp(y, 0, this.height - 1);

        const i0 = Math.floor(x);
        const j0 = Math.floor(y);

        const i1 = Math.min(i0 + 1, this.width - 1);
        const j1 = Math.min(j0 + 1, this.height - 1);

        const tx = x - i0;
        const ty = y - j0;

        const q00 = this.get(i0, j0);
        const q01 = this.get(i0, j1);
        const q10 = this.get(i1, j0);
        const q11 = this.get(i1, j1);

        return (
            (1 - tx) * (1 - ty) * q00 +
            (1 - tx) * ty       * q01 +
            tx       * (1 - ty) * q10 + 
            tx       * ty       * q11
        )
    }
}

export class DoubleBufferedGrid {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.primary = new Float32Array(width * height);
        this.secondary = new Float32Array(width * height);
    }

    get(i, j) {
        return this.primary[j * this.width + i];
    }

    update(i, j, f) {
        this.secondary[j * this.width + i] = f;
    }

    set(i, j, f) {
        this.primary[j * this.width + i] = f;
    }

    sample(x, y) {
        x = clamp(x, 0, this.width - 1);
        y = clamp(y, 0, this.height - 1);        

        const i0 = Math.floor(x);
        const j0 = Math.floor(y);

        const i1 = Math.min(i0 + 1, this.width - 1);
        const j1 = Math.min(j0 + 1, this.height - 1);

        const tx = x - i0;
        const ty = y - j0;

        const q00 = this.get(i0, j0);
        const q01 = this.get(i0, j1);
        const q10 = this.get(i1, j0);
        const q11 = this.get(i1, j1);

        return (
            (1 - tx) * (1 - ty) * q00 +
            (1 - tx) * ty       * q01 +
            tx       * (1 - ty) * q10 + 
            tx       * ty       * q11
        )
    }

    swap() {
        [ this.primary, this.secondary ] = [ this.secondary, this.primary ];
    }

    splat(x, y, f) {
        x = clamp(x, 0, this.width - 1);
        y = clamp(y, 0, this.height - 1);        

        const i0 = Math.floor(x);
        const j0 = Math.floor(y);

        const i1 = Math.min(i0 + 1, this.width - 1);
        const j1 = Math.min(j0 + 1, this.height - 1);

        const tx = x - i0;
        const ty = y - j0;

        this.primary[j0 * this.width + i0] += (1 - tx) * (1 - ty) * f;
        this.primary[j1 * this.width + i0] += (1 - tx) * ty       * f;
        this.primary[j0 * this.width + i1] += tx       * (1 - ty) * f;
        this.primary[j1 * this.width + i1] += tx       * ty       * f;
    }
}
