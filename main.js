import * as Canvas from './canvas.js';
import { PixelArray } from './arrays.js';
import { Fluid } from './fluid.js';
import { densityToRGB, velocityToRGB } from './utils.js';
import { mouse } from './mouse.js';

Canvas.resize(200, 150);

const ctx = Canvas.context();

if (ctx == null) {
    alert("Couldn't retrieve 2d context from canvas");
}

else { 
    const width = Canvas.canvas.width;
    const height = Canvas.canvas.height;

    const fluid = new Fluid(width, height);
    const pixels = new PixelArray(ctx.getImageData(0, 0, width, height));

    fluid.randomize(20, 400);

    loop(ctx, fluid, pixels);

    document.addEventListener("keydown", event => {
        if (event.code === "Space") fluid.randomize(20, 400);
    });
}

async function loop(ctx, fluid, pixels) {
    let prevMouseXY = null;
    let mouseVelocity = [0, 0];

    let prev_time = null;
    let dt = 1 / 60;

    let timestamp = await new Promise(requestAnimationFrame);
    fluid.render(pixels);
    ctx.putImageData(pixels.export(), 0, 0);

    for (;;) {
        if (prev_time != null) dt = (timestamp - prev_time) / 1000;
        prev_time = timestamp;

        if (prevMouseXY != null) mouseVelocity = [
            (mouse.x - prevMouseXY[0]) / dt,
            (mouse.y - prevMouseXY[1]) / dt
        ]
        prevMouseXY = [mouse.x, mouse.y];

        fluid.splatVelocity(mouse.x, mouse.y, 5, ...mouseVelocity);

        if (mouse.clicked) fluid.splatDensity(mouse.x, mouse.y, 20, 30);

        fluid.step(dt);

        timestamp = await new Promise(requestAnimationFrame);
        fluid.render(pixels);
        ctx.putImageData(pixels.export(), 0, 0);
    }
}
