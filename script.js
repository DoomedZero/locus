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

let state = "idle";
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

function setHUD() {
    ctx.save();
    ctx.font = "600 15px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#111";
    ctx.fillText("Draw a circle around the dot", cx, 30);

    ctx.restore();
}

setGuide();
setHUD();

function samplePoint(e) {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    return { x, y, r, angle };
}

let isDrawing = false;

canvas.addEventListener("pointerdown", (e) => {

    points = [];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setGuide();
    setHUD();

    isDrawing = true;
    const { x, y } = samplePoint(e);

    const pt = samplePoint(e);
    points.push(pt);

    ctx.beginPath();
    ctx.moveTo(x, y);
});

canvas.addEventListener("pointermove", (e) => {

    if (!isDrawing) return;
    const { x, y } = samplePoint(e);

    const pt = samplePoint(e);
    points.push(pt);

    ctx.lineTo(x, y);
    ctx.stroke();
});

function stopDrawing() {
    isDrawing = false;
    ctx.closePath();
};

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
