(function () {
    "use strict";

    function roundTop(ctx, x, y, w, h) {
        if (h < 1 || w < 1) {
            return;
        }
        var radius = Math.min(6, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x, y + h);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h);
        ctx.closePath();
        ctx.fill();
    }

    function draw(ctx, width, height, values, colors, range) {
        var n = values.length;
        var max = 1;
        var i;
        for (i = 0; i < n; i += 1) {
            if (values[i] > max) {
                max = values[i];
            }
        }
        var gap = n > 36 ? 2 : 5;
        var barW = Math.max(2, (width - 28 - gap * Math.max(0, n - 1)) / Math.max(1, n));
        ctx.fillStyle = "#8fb4c8";
        ctx.fillRect(16, height - 22, width - 32, 1);
        for (i = 0; i < n; i += 1) {
            var h = Math.max(2, (values[i] / max) * (height - 58));
            var x = 16 + i * (barW + gap);
            var y = height - 28 - h;
            ctx.fillStyle = colors[i] || "#3ec8e0";
            roundTop(ctx, x, y, barW, h);
            if (n <= 22) {
                ctx.fillStyle = "#d5e4ef";
                ctx.font = "11px Segoe UI, sans-serif";
                ctx.textAlign = "center";
                ctx.fillText(String(values[i]), x + barW / 2, height - 8);
            }
        }
        if (range && range.lo !== undefined && range.hi !== undefined && range.hi >= range.lo) {
            var x1 = 16 + range.lo * (barW + gap);
            var x2 = 16 + range.hi * (barW + gap) + barW;
            ctx.strokeStyle = "#ffd27a";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x1, 16);
            ctx.lineTo(x2, 16);
            ctx.stroke();
        }
    }

    window.StemBars = { draw: draw };
}());
