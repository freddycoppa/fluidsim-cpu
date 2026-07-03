import { canvas } from './canvas.js';

export const mouse = new class {
    constructor() {
        this.x = 0;
        this.y = 0;
        this.clicked = false;

        canvas.addEventListener("pointermove", event => {
            const rect = canvas.getBoundingClientRect();
            this.x = (event.clientX - rect.left) / rect.width * canvas.width;
            this.y = (event.clientY - rect.top ) / rect.height * canvas.height;
        });

        canvas.addEventListener("pointerdown", event => {
            this.clicked = true;
            const rect = canvas.getBoundingClientRect();
            this.x = (event.clientX - rect.left) / rect.width * canvas.width;
            this.y = (event.clientY - rect.top ) / rect.height * canvas.height;
        });

        canvas.addEventListener("pointerup", event => {
            this.clicked = false;
            const rect = canvas.getBoundingClientRect();
            this.x = (event.clientX - rect.left) / rect.width * canvas.width;
            this.y = (event.clientY - rect.top ) / rect.height * canvas.height;
        });
    }
}
