export function clamp(x, lo, hi) {
    return Math.max(lo, Math.min(hi, x));
}

export function wrap(x, lo, hi) {
    const range = hi - lo;
    return ((x - lo) % range + range) % range + lo;
}

export function smoothstep(x) {
    x /= 255;
    return 255 * x * x * (3 - 2 * x);
}

export function densityToRGB(d, maxVal = 255) {
    //d = Math.max(0, Math.min(255, d)) / 255;

    if (maxVal == 0) return [0, 0, 0];

    d /= maxVal;

    // optional contrast boost
    d = Math.pow(d, 0.85);

    const stops = [
        [0.00, [0,   0,   0  ]], // black
        [0.12, [90,  0,   140]], // purple
        [0.25, [0,   80,  255]], // blue
        [0.40, [0,   220, 255]], // cyan
        [0.55, [0,   255, 120]], // greenish
        [0.70, [255, 255, 0  ]], // yellow
        [0.82, [255, 140, 0  ]], // orange
        [0.92, [255, 0,   80 ]], // pink-red
        [1.00, [255, 255, 255]]  // white
    ];

    for (let i = 0; i < stops.length - 1; i++) {
        const [t0, c0] = stops[i];
        const [t1, c1] = stops[i + 1];

        if (d <= t1) {
            const u = (d - t0) / (t1 - t0);
            return [
                Math.round(c0[0] + (c1[0] - c0[0]) * u),
                Math.round(c0[1] + (c1[1] - c0[1]) * u),
                Math.round(c0[2] + (c1[2] - c0[2]) * u)
            ];
        }
    }

    return [255, 255, 255];
}

export function velocityToRGB(u, v, maxSpeed = 100) {
    const angle = Math.atan2(v, u);              // -PI .. PI
    const hue = (angle / (2 * Math.PI) + 1) % 1; // 0 .. 1

    const speed = Math.hypot(u, v);
    const value = Math.min(1, speed / maxSpeed); // brightness from speed
    const saturation = 1;

    const h = hue * 6;
    const i = Math.floor(h);
    const f = h - i;
    const p = value * (1 - saturation);
    const q = value * (1 - f * saturation);
    const t = value * (1 - (1 - f) * saturation);

    let r, g, b;
    switch (i % 6) {
        case 0: r = value; g = t;     b = p;     break;
        case 1: r = q;     g = value; b = p;     break;
        case 2: r = p;     g = value; b = t;     break;
        case 3: r = p;     g = q;     b = value; break;
        case 4: r = t;     g = p;     b = value; break;
        case 5: r = value; g = p;     b = q;     break;
    }

    return [
        Math.round(r * 255),
        Math.round(g * 255),
        Math.round(b * 255)
    ];
}

export function sCurve(x, k = 2) {
    if (x < 0.5) {
        return 0.5 * Math.pow(2 * x, k);
    } else {
        return 1.0 - 0.5 * Math.pow(2 * (1.0 - x), k);
    }
}

export function densityToColor(density) {
    // density: 0..255
    const t = clamp(density / 255, 0, 1);

    // Google's Turbo colormap approximation
    const r = 34.61
        + t * (1172.33
        + t * (-10793.56
        + t * (33300.12
        + t * (-38394.49
        + t * 14825.05))));

    const g = 23.31
        + t * (557.33
        + t * (1225.33
        + t * (-3574.96
        + t * (1073.77
        + t * 707.56))));

    const b = 27.2
        + t * (3211.1
        + t * (-15327.97
        + t * (27814.0
        + t * (-22569.18
        + t * 6838.66))));

    return [
        Math.round(Math.min(255, Math.max(0, r))),
        Math.round(Math.min(255, Math.max(0, g))),
        Math.round(Math.min(255, Math.max(0, b))),
    ];
}