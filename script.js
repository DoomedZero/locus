const canvas = document.getElementById("canvas");
canvas.width = 960;
canvas.height = 960;
const ctx = canvas.getContext("2d");

function drawCenter(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
}

drawCenter(960 / 2, 960 / 2, 8, "red");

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
