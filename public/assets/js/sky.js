(function () {
    "use strict";

    var canvas = document.getElementById("sky");
    if (!canvas) {
        return;
    }
    var ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
        return;
    }

    var caption = document.getElementById("sky-caption");
    var reduce = window.StemLab && StemLab.reducedMotion ? StemLab.reducedMotion() : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var labels = [
        "A shell under gravity",
        "Bodies falling around a star",
        "Heat, made visible",
        "Order, one swap at a time"
    ];
    function captionText(index) {
        var fallback = labels[index] || labels[0];
        if (window.StemLab && typeof StemLab.t === "function") {
            return StemLab.t("sky" + index, fallback);
        }
        return fallback;
    }
    var duration = 7.4;
    var fade = 0.7;
    var stars = [];
    var gas = [];
    var bars = [42, 78, 30, 92, 55, 18, 70, 36, 84, 48];
    var order = bars.slice();
    var sortI = 0;
    var sortJ = 0;
    var sortHold = 0;
    var width = 0;
    var height = 0;
    var dpr = 1;
    var running = true;
    var pointer = { x: 0.5, y: 0.35 };
    var labelIndex = -1;
    var last = 0;
    if (!ctx.roundRect) {
        ctx.roundRect = function (x, y, w, h) {
            ctx.rect(x, y, w, h);
        };
    }

    function seed() {
        stars = [];
        gas = [];
        var i;
        for (i = 0; i < 90; i += 1) {
            stars.push({
                x: Math.random(),
                y: Math.random(),
                r: Math.random() * 1.3 + 0.2,
                p: Math.random() * Math.PI * 2,
                s: 0.15 + Math.random() * 0.55
            });
        }
        for (i = 0; i < 46; i += 1) {
            gas.push({
                x: 0.12 + Math.random() * 0.76,
                y: 0.16 + Math.random() * 0.5,
                vx: (Math.random() - 0.5) * 0.16,
                vy: (Math.random() - 0.5) * 0.16,
                r: Math.random() * 2.2 + 1.1
            });
        }
    }

    function resize() {
        var rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function fadeAlpha(local) {
        if (local < fade) {
            return local / fade;
        }
        if (local > duration - fade) {
            return Math.max(0, (duration - local) / fade);
        }
        return 1;
    }

    function drawStars(time, shiftX, shiftY) {
        var i;
        for (i = 0; i < stars.length; i += 1) {
            var star = stars[i];
            var twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * star.s + star.p));
            ctx.globalAlpha = twinkle * 0.7;
            ctx.fillStyle = "#f4f7ff";
            ctx.beginPath();
            ctx.arc(
                (star.x * width + shiftX + time * 4 * star.s) % width,
                (star.y * height + shiftY) % height,
                star.r,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function arcPoint(t) {
        var angle = 58 * Math.PI / 180;
        var speed = 1;
        var g = 1.2;
        var vx = Math.cos(angle) * speed;
        var vy = Math.sin(angle) * speed;
        var flight = (2 * vy) / g;
        var time = Math.max(0, Math.min(1, t)) * flight;
        var x = vx * time;
        var y = vy * time - 0.5 * g * time * time;
        var range = vx * flight;
        var apex = (vy * vy) / (2 * g);
        return {
            x: width * 0.08 + (x / range) * width * 0.78,
            y: height * 0.7 - (y / apex) * height * 0.46
        };
    }

    function drawArc(local) {
        var progress = (local % 3.4) / 3.4;
        var steps = 48;
        var i;
        ctx.save();
        ctx.strokeStyle = "rgba(215, 228, 255, 0.35)";
        ctx.setLineDash([3, 7]);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (i = 0; i <= steps; i += 1) {
            var point = arcPoint(i / steps);
            if (i === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(180, 210, 255, 0.9)";
        ctx.shadowColor = "rgba(140, 180, 255, 0.8)";
        ctx.shadowBlur = 16;
        ctx.beginPath();
        var head = arcPoint(progress);
        for (i = 0; i <= 16; i += 1) {
            var sample = arcPoint(progress - i * 0.012);
            if (i === 0) {
                ctx.moveTo(sample.x, sample.y);
            } else {
                ctx.lineTo(sample.x, sample.y);
            }
        }
        ctx.stroke();
        var glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 18);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.35, "rgba(190, 215, 255, 0.9)");
        glow.addColorStop(1, "rgba(190, 215, 255, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    function drawOrbit(time) {
        var cx = width * 0.5 + (pointer.x - 0.5) * 24;
        var cy = height * 0.46;
        var glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 70);
        glow.addColorStop(0, "rgba(255, 236, 200, 0.95)");
        glow.addColorStop(0.25, "rgba(255, 186, 110, 0.45)");
        glow.addColorStop(1, "rgba(255, 186, 110, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, 70, 0, Math.PI * 2);
        ctx.fill();
        var orbits = [
            { rx: Math.min(width, 980) * 0.16, ry: height * 0.12, speed: 0.55, color: "#d7e4ff" },
            { rx: Math.min(width, 980) * 0.26, ry: height * 0.2, speed: 0.32, color: "#d4c6ff" },
            { rx: Math.min(width, 980) * 0.36, ry: height * 0.16, speed: -0.22, color: "#f3d48a" }
        ];
        orbits.forEach(function (orbit, index) {
            ctx.strokeStyle = "rgba(255,255,255,0.14)";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.ellipse(cx, cy, orbit.rx, orbit.ry, 0, 0, Math.PI * 2);
            ctx.stroke();
            var angle = time * orbit.speed + index;
            var x = cx + Math.cos(angle) * orbit.rx;
            var y = cy + Math.sin(angle) * orbit.ry;
            ctx.fillStyle = orbit.color;
            ctx.shadowColor = orbit.color;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(x, y, 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        });
    }

    function drawGas(dt, heat) {
        var left = width * 0.1;
        var right = width * 0.9;
        var top = height * 0.14;
        var bottom = height * 0.68;
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(left, top, right - left, bottom - top, 18);
        ctx.stroke();
        var pace = 1 + heat * 3.2;
        gas.forEach(function (mote) {
            mote.x += mote.vx * pace * dt;
            mote.y += mote.vy * pace * dt;
            if (mote.x < 0.12 || mote.x > 0.88) {
                mote.vx *= -1;
            }
            if (mote.y < 0.16 || mote.y > 0.64) {
                mote.vy *= -1;
            }
            var hot = heat;
            var red = Math.round(140 + hot * 115);
            var green = Math.round(190 - hot * 70);
            var blue = Math.round(255 - hot * 160);
            ctx.fillStyle = "rgba(" + red + "," + green + "," + blue + ",0.9)";
            ctx.beginPath();
            ctx.arc(mote.x * width, mote.y * height, mote.r + hot, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function stepBars() {
        sortHold += 1;
        if (sortHold < 8) {
            return;
        }
        sortHold = 0;
        if (sortI >= order.length) {
            order = bars.slice();
            sortI = 0;
            sortJ = 0;
            return;
        }
        if (sortJ >= order.length - sortI - 1) {
            sortI += 1;
            sortJ = 0;
            return;
        }
        if (order[sortJ] > order[sortJ + 1]) {
            var swap = order[sortJ];
            order[sortJ] = order[sortJ + 1];
            order[sortJ + 1] = swap;
        }
        sortJ += 1;
    }

    function drawBars() {
        var count = order.length;
        var gap = 10;
        var barWidth = Math.min(28, (width * 0.62) / count - gap);
        var total = count * barWidth + (count - 1) * gap;
        var x0 = (width - total) / 2;
        var base = height * 0.72;
        var i;
        for (i = 0; i < count; i += 1) {
            var comparing = i === sortJ || i === sortJ + 1;
            var h = (order[i] / 100) * height * 0.34;
            ctx.fillStyle = comparing ? "#f3d48a" : "rgba(215, 228, 255, 0.82)";
            ctx.beginPath();
            ctx.roundRect(x0 + i * (barWidth + gap), base - h, barWidth, h, 5);
            ctx.fill();
        }
    }

    function frame(now) {
        if (!running) {
            return;
        }
        var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
        last = now;
        var time = now / 1000;
        var shiftX = (pointer.x - 0.5) * 18;
        var shiftY = (pointer.y - 0.5) * 10;
        ctx.clearRect(0, 0, width, height);
        drawStars(time, shiftX, shiftY);
        if (!reduce) {
            var cycle = (time % (duration * 4));
            var index = Math.floor(cycle / duration);
            var local = cycle - index * duration;
            if (index !== labelIndex && caption) {
                labelIndex = index;
                var text = caption.querySelector("span:last-child");
                if (text) {
                    text.textContent = captionText(index);
                }
            }
            ctx.save();
            ctx.globalAlpha = fadeAlpha(local);
            if (index === 0) {
                drawArc(local);
            } else if (index === 1) {
                drawOrbit(time);
            } else if (index === 2) {
                drawGas(dt, 0.25 + 0.75 * (0.5 - 0.5 * Math.cos(local * 0.9)));
            } else {
                stepBars();
                drawBars();
            }
            ctx.restore();
        } else {
            drawOrbit(1.2);
            if (caption && labelIndex !== 1) {
                labelIndex = 1;
                var still = caption.querySelector("span:last-child");
                if (still) {
                    still.textContent = captionText(1);
                }
            }
        }
        if (!reduce) {
            window.requestAnimationFrame(frame);
        }
    }

    seed();
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", function (event) {
        pointer.x = event.clientX / Math.max(1, window.innerWidth);
        pointer.y = event.clientY / Math.max(1, window.innerHeight);
    });
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            running = false;
            return;
        }
        if (!running && !reduce) {
            running = true;
            window.requestAnimationFrame(frame);
        }
    });
    window.requestAnimationFrame(frame);
    document.addEventListener("stem-access", function () {
        if (!caption) {
            return;
        }
        var text = caption.querySelector("span:last-child");
        if (text) {
            text.textContent = captionText(labelIndex);
        }
    });
}());
