const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

points = [];

const size = window.innerHeight > window.innerWidth ? window.innerWidth : window.innerHeight;

const dpr = window.devicePixelRatio || 1;

canvas.width = size * dpr;
canvas.height = size * dpr;

canvas.style.width = `${size}px`;
canvas.style.height = `${size}px`;

ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

function set() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = 'lightyellow';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.010, 0, Math.PI * 2);
    ctx.fill();
}

set();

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
    pointer = [];
    isDrawing = true;
    const { x, y } = getCoords(e);
    pointer.push({ x, y });
    ctx.beginPath();
    ctx.moveTo(x, y);
});

canvas.addEventListener("pointermove", (e) => {
    if (!isDrawing) return;
    const { x, y } = getCoords(e);
    pointer.push({ x, y });
    ctx.lineTo(x, y);
    ctx.stroke();
});

async function stopDrawing () {
    isDrawing = false;
    ctx.closePath();
    await sleep(2000);
    set();
};

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
