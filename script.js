const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const size = Math.min(window.innerHeight, window.innerWidth);
const dpr = window.devicePixelRatio || 1;

canvas.width = Math.round(size * dpr);
canvas.height = Math.round(size * dpr);
canvas.style.width = `${size}px`;
canvas.style.height = `${size}px`;

ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

const cx = size / 2;
const cy = size / 2;
const minSafeRadius = size * 0.1;

let points = [];

function setStroke() {
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
}
setStroke();

function setGuide() {
    ctx.save();

    ctx.fillStyle = 'lightyellow';
    ctx.beginPath();
    ctx.arc(cx, cy, minSafeRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.01, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
}
setGuide();

let isDrawing = false;

function getCoords(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

canvas.addEventListener("pointerdown", (e) => {

    points = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setGuide();

    isDrawing = true;
    const { x, y } = getCoords(e);

    dx = x - cx
    dy = y - cy

    r = Math.hypot(dx, dy);
    angle = Math.atan2(dy, dx)

    points.push({ x, y, r, angle });
    ctx.beginPath();
    ctx.moveTo(x, y);
});

canvas.addEventListener("pointermove", (e) => {

    if (!isDrawing) return;
    const { x, y } = getCoords(e);

    dx = x - cx
    dy = y - cy

    r = Math.hypot(dx, dy);
    angle = Math.atan2(dy, dx)

    points.push({ x, y, r, angle });
    ctx.lineTo(x, y);
    ctx.stroke();
});

function stopDrawing() {
    isDrawing = false;
    ctx.closePath();
};

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
