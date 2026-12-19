const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let size = 0;

if (window.innerHeight > window.innerWidth) {
    size = window.innerWidth;
    console.log(size);
} else {
    size = window.innerHeight;
    console.log(size);
}

const dpr = window.devicePixelRatio || 1;

console.log(dpr);

canvas.width = size * dpr;
canvas.height = size * dpr;

canvas.style.width = `${size}px`;
canvas.style.height = `${size}px`;

ctx.scale(dpr, dpr);

ctx.fillStyle = 'lightyellow';
ctx.beginPath();
ctx.arc(size / 2, size / 2, size * 0.10, 0, Math.PI * 2);
ctx.fill();

ctx.fillStyle = 'red';
ctx.beginPath();
ctx.arc(size / 2, size / 2, size * 0.010, 0, Math.PI * 2);
ctx.fill();

ctx.lineWidth = 4;
let isDrawing = false;

function getCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

canvas.addEventListener("pointerdown", (e) => {
    isDrawing = true;
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
});

canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing) return;
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
});

const stopDrawing = () => {
    isDrawing = false;
    ctx.closePath();
};

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
