import { DoubleBufferedGrid } from './arrays.js';
import { velocityToRGB, densityToRGB, smoothstep } from './utils.js';

export class Fluid {
    constructor(width, height) {
        this.width = width;
        this.height = height;

        this.velX = new DoubleBufferedGrid(width + 1, height);
        this.velY = new DoubleBufferedGrid(width, height + 1);
        this.density = new DoubleBufferedGrid(width, height);
        
        this.overrelaxation = 1.9;
        this.decay = 0.5;
    }

    randomize(radius, speed, n = 20) {
        for (let i = 0; i < n; i++) {
            const x0 = Math.random() * this.width;
            const y0 = Math.random() * this.height;
            const theta = Math.random() * 2 * Math.PI;
            const u = speed * Math.cos(theta);
            const v = speed * Math.sin(theta);

            this.splatDensity(x0, y0, radius, 200);
            this.splatVelocity(x0, y0, radius, u, v);
        }
    }

    sampleDensity(x, y) {
        return this.density.sample(x - 0.5, y - 0.5);
    }

    sampleU(x, y) {
        return this.velX.sample(x, y - 0.5);
    }

    splatU(x, y, u) {
        this.velX.splat(x, y - 0.5, u);
    }

    sampleV(x, y) {
        return this.velY.sample(x - 0.5, y);
    }

    splatV(x, y, v) {
        this.velY.splat(x - 0.5, y, v);
    }

    sampleVelocity(x, y) {
        return [
            this.sampleU(x, y),
            this.sampleV(x, y)
        ]
    }

    advectDensity(dt) {
        for (let j = 0; j < this.height; j++) {
            for (let i = 0; i < this.width; i++) {
                const [x, y] = [i + 0.5, j + 0.5];
                const [u, v] = this.sampleVelocity(x, y);
                const [x_prev, y_prev] = [x - u * dt, y - v * dt];
                const rho_next = this.sampleDensity(x_prev, y_prev);
                this.density.update(i, j, rho_next);
            }
        }
        this.density.swap();
    }

    decayDensity(dt) {
        const factor = Math.exp(-this.decay * dt);
        for (let j = 0; j < this.height; j++) {
            for (let i = 0; i < this.width; i++) {
                this.density.set(i, j, this.density.get(i, j) * factor);
            }
        }
    }

    advectVelocity(dt) {
        for (let j = 0; j < this.height; j++) {
            for (let i = 0; i <= this.width; i++) {
                const [x, y] = [i, j + 0.5];
                const [u, v] = this.sampleVelocity(x, y);
                const [x_prev, y_prev] = [x - u * dt, y - v * dt];
                const u_next = this.sampleU(x_prev, y_prev);
                this.velX.update(i, j, u_next);
            }
        }
        for (let j = 0; j <= this.height; j++) {
            for (let i = 0; i < this.width; i++) {
                const [x, y] = [i + 0.5, j];
                const [u, v] = this.sampleVelocity(x, y);
                const [x_prev, y_prev] = [x - u * dt, y - v * dt];
                const v_next = this.sampleV(x_prev, y_prev);
                this.velY.update(i, j, v_next);
            }
        }
        this.velX.swap();
        this.velY.swap();
    }

    s(i, j) {
        if (i <  0             ) return 0;
        if (i > this.width  - 1) return 0;
        if (j <  0             ) return 0;
        if (j > this.height - 1) return 0;
        return 1;
    }

    project(n = 40) {
        for (let k = 0; k < n; k++) {
            for (let j = 0; j < this.height; j++) {
                for (let i = 0; i < this.width; i++) {
                    if (this.s(i, j) == 0.0) continue;
                    const u0 = this.velX.get(i    , j    );
                    const u1 = this.velX.get(i + 1, j    );
                    const v0 = this.velY.get(i    , j    );
                    const v1 = this.velY.get(i    , j + 1);
                    const d = (u1 - u0 + v1 - v0) * this.overrelaxation;
                    const sn = this.s(i, j - 1);
                    const se = this.s(i + 1, j);
                    const ss = this.s(i, j + 1);
                    const sw = this.s(i - 1, j);
                    const s = sn + se + ss + sw;
                    if (s == 0.0) continue;
                    this.velX.set(i    , j    , u0 + d * sw / s);
                    this.velX.set(i + 1, j    , u1 - d * se / s);
                    this.velY.set(i    , j    , v0 + d * sn / s);
                    this.velY.set(i    , j + 1, v1 - d * ss / s);
                }
            }
        }
    }

    step(dt) {
        this.advectDensity(dt);
        this.decayDensity(dt);
        this.advectVelocity(dt);
        this.project(10);
    }

    render(pixels) {
        for (let j = 0; j < this.height; j++) {
            for (let i = 0; i < this.width; i++) {
                const [u, v] = this.sampleVelocity(i + 0.5, j + 0.5);
                const d = this.sampleDensity(i + 0.5, j + 0.5);
                pixels.set(i, j, ...densityToRGB(smoothstep(d)), 255);
            }
        }
    }

    splatVelocity(x0, y0, r, u, v) {
        for (let y = y0 - r; y <= y0 + r; y++) {
            for (let x = x0 - r; x <= x0 + r; x++) {
                if (x < 1 || x > this.width - 1) continue;
                if (y < 1 || y > this.height - 1) continue;
                if ((x0 - x) ** 2 + (y0 - y) ** 2 <= r ** 2) {
                    this.splatU(x, y, u * Math.exp(
                        - ((x0 - x) ** 2 + (y0 - y) ** 2) / (2 * r ** 2)
                    ));
                    this.splatV(x, y, v * Math.exp(
                        - ((x0 - x) ** 2 + (y0 - y) ** 2) / (2 * r ** 2)
                    ));
                }
            }
        }
    }

    splatDensity(x0, y0, r, dens) {
        for (let y = y0 - r; y <= y0 + r; y++) {
            for (let x = x0 - r; x <= x0 + r; x++) {
                if (x < 0 || x > this.width - 1) continue;
                if (y < 0 || y > this.height - 1) continue;
                if ((x0 - x) ** 2 + (y0 - y) ** 2 <= r ** 2) {
                    this.density.splat(x - 0.5, y - 0.5, dens * Math.exp(
                        - ((x0 - x) ** 2 + (y0 - y) ** 2) / (2 * r ** 2)
                    ))
                }
            }
        }
    }
}
