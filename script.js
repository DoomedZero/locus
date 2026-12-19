const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const size = Math.min(window.innerWidth, window.innerHeight);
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
let activePointerId = null;
let lastStatus = { label: "Draw a circle around the dot", detail: "" };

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

function drawStroke(pts, color = "#111") {
    if (pts.length < 2) return;
    ctx.save();

    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.stroke();
    ctx.restore();
}

function setHud() {
    ctx.save();
    ctx.font = "600 15px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = state === "failed" ? "#b91c1c" : "#111";
    ctx.fillText(lastStatus.label, cx, 30);

    if (lastStatus.detail) {
        ctx.font = "400 13px system-ui, -apple-system, sans-serif";
        ctx.fillStyle = "#4b5563";
        ctx.fillText(lastStatus.detail, cx, 50);
    }
    ctx.restore();
}

function renderScene(result = null) {
    ctx.clearRect(0, 0, size, size);
    setGuide();

    if (result && Number.isFinite(result.meanR)) {
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = "rgba(17, 17, 17, 0.25)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, result.meanR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    const strokeColor =
        state === "failed" ? "#dc2626" : state === "scored" ? "#15803d" : "#111";
    drawStroke(points, strokeColor);
    setHud();
}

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

function isOutOfBounds(pt) {
    return pt.x < 0 || pt.y < 0 || pt.x > size || pt.y > size;
}

function scoreCircle(pts) {

    let sweep = 0;
    let sumR = 0;
    for (let i = 0; i < pts.length; i++) {
        sumR += pts[i].r;
        if (i > 0) {
            const delta = pts[i].angle - pts[i - 1].angle;
            const wrapped = Math.atan2(Math.sin(delta), Math.cos(delta));
            sweep += wrapped;
        }
    }

    const meanR = sumR / pts.length;
    const absSweep = Math.abs(sweep);
    const fullTurn = Math.PI * 2;

    if (absSweep < fullTurn * 0.55) {
        return {
            valid: false,
            reason: `Only ${Math.round((absSweep / fullTurn) * 360)}° swept`,
        };
    }

    let sqDiffSum = 0;
    for (const pt of pts) {
        const diff = pt.r - meanR;
        sqDiffSum += diff * diff;
    }
    const rmsRadiusError = Math.sqrt(sqDiffSum / pts.length);
    const relRadiusError = rmsRadiusError / Math.max(meanR, 1);

    const first = pts[0];
    const last = pts[pts.length - 1];
    const gapRatio = Math.hypot(last.x - first.x, last.y - first.y) / Math.max(meanR, 1);

    const sweepScore = Math.min(1, absSweep / fullTurn);
    const roundnessScore = Math.exp(-relRadiusError * 4.5);
    const closureScore = Math.exp(-gapRatio * 2.2);

    const score = Math.round(
        Math.max(0, Math.min(100, sweepScore * roundnessScore * closureScore * 100))
    );

    return {
        valid: true,
        score,
        meanR,
        detail: `${Math.round((absSweep / fullTurn) * 360)}°`,
    };
}

function failAttempt(label, detail) {
    state = "failed";
    lastStatus = { label, detail };
    renderScene();
}

canvas.addEventListener("pointerdown", (e) => {
    activePointerId = e.pointerId;
    canvas.setPointerCapture(e.pointerId);

    points = [];
    state = "drawing";
    lastStatus = { label: "Keep going…", detail: "" };

    const pt = samplePoint(e);
    points.push(pt);
    renderScene();

    if (pt.r < minSafeRadius) {
        failAttempt("Too close", "Stay outside the yellow zone");
    }
});

canvas.addEventListener("pointermove", (e) => {
    if (state !== "drawing" || e.pointerId !== activePointerId) return;

    const pt = samplePoint(e);
    if (isOutOfBounds(pt)) {
        failAttempt("Try again", "Stroke left the square");
        return;
    }

    if (pt.r < minSafeRadius) {
        failAttempt("Too close", "Stay outside the yellow zone");
        return;
    }

    points.push(pt);
    renderScene();
});

function finishPointer(e, cancelled = false) {
    if (e.pointerId !== activePointerId) return;
    if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
    }
    activePointerId = null;

    if (state !== "drawing") return;

    if (cancelled) {
        failAttempt("Try again", "Pointer interrupted");
        return;
    }

    const result = scoreCircle(points);

    if (!result.valid) {
        failAttempt("Try again", "");
        return;
    }

    state = "scored";
    lastStatus = { label: `${result.score} / 100`, detail: result.detail };
    renderScene(result);
}

canvas.addEventListener("pointerup", (e) => finishPointer(e, false));
canvas.addEventListener("pointercancel", (e) => finishPointer(e, true));

renderScene();