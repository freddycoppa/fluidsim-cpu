export const canvas = document.getElementById("fluid-canvas");

export function resize(width, height) {
    canvas.width = width;
    canvas.height = height;
}

export function context() {
    return canvas.getContext("2d");
}
