// Hugely inspired by https://www.carmenansio.com/articles/halftone-in-the-browser/?ref=sidebar
const card = document.querySelector(".halo-card");
const canvas = document.querySelector("#halo");
const ctx = canvas.getContext("2d");

let mouseX = 0;
let mouseY = 0;
let smoothMouseX = 0;
let smoothMouseY = 0;

let hoverStrength = 0;
let targetHover = 0;
let elapsed = 0;

const spacing = 24;

const haloR = 220;
const baseR = 1;
const maxBoost = 11;

function resizeCanvas() {
    const rect = card.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

const resizeObserver = new ResizeObserver(resizeCanvas);
resizeObserver.observe(card);

resizeCanvas();

// Mouse interaction
card.addEventListener("pointerenter", () => {
    targetHover = 1;
});

card.addEventListener("pointerleave", () => {
    targetHover = 0;
});

card.addEventListener("pointermove", (e) => {
    const rect = card.getBoundingClientRect();

    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});

// Draw hexagon
function drawHexagon(x, y, radius, color) {
    ctx.beginPath();

    for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;

        const px = x + radius * Math.cos(angle);
        const py = y + radius * Math.sin(angle);

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

// Animation
function animate() {
    const width = card.clientWidth;
    const height = card.clientHeight;

    ctx.clearRect(0, 0, width, height);

    // Clip drawing to card boundaries
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();

    // Smooth hover transition
    hoverStrength += (targetHover - hoverStrength) * 0.08;

    elapsed += 0.006;

    smoothMouseX += (mouseX - smoothMouseX) * 0.06;
    smoothMouseY += (mouseY - smoothMouseY) * 0.06;

    const rowSpacing = spacing * Math.sqrt(3) / 2;

    for (let row = 0, y = spacing / 2;
         y < height + spacing;
         row++, y += rowSpacing) {

        // Offset alternate rows for a honeycomb grid
        const offset = (row % 2) * spacing / 2;

        for (let x = spacing / 2 + offset;
             x < width + spacing;
             x += spacing) {

            const dx = x - smoothMouseX;
            const dy = y - smoothMouseY;

            const dist = Math.hypot(dx, dy);

            // Gaussian falloff
            const t = Math.exp(
                -(dist * dist) / (haloR * haloR * 0.3)
            ) * hoverStrength;

            // Size
            const radius = baseR + maxBoost * t;

            // Color: purple / pink gradient
            const hueAngle = Math.atan2(dy, dx);

            const hue = 270 + Math.sin(hueAngle + elapsed * 0.15) * 35;

            const sat = 65 + 20 * t;
            const light = 55 + 15 * t;
            const alpha = 0.04 + 0.35 * t;

            const color = `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`;

            drawHexagon(x, y, radius, color);
        }
    }

    ctx.restore();

    requestAnimationFrame(animate);
}

animate();
