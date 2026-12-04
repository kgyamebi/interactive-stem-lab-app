(function () {
    "use strict";

    var WORLD_W = 1000;
    var WORLD_H = 640;
    var LEFT = 90;
    var RIGHT = 910;
    var TOP = 80;
    var BOTTOM = 560;
    var canvas = null;
    var tempInput = null;
    var countInput = null;
    var loop = null;
    var particles = [];
    var impacts = [];
    var userPaused = false;
    var flash = { left: 0, right: 0, top: 0, bottom: 0 };
    var lastLive = 0;

    function temperature() {
        return Number(tempInput.value) || 300;
    }

    function targetCount() {
        return Number(countInput.value) || 220;
    }

    function speedScale() {
        return 165 * Math.sqrt(temperature() / 300);
    }

    function makeParticle() {
        var angle = Math.random() * Math.PI * 2;
        var base = 0.55 + Math.random() * 0.9;
        var speed = base * speedScale();
        return {
            x: LEFT + 12 + Math.random() * (RIGHT - LEFT - 24),
            y: TOP + 12 + Math.random() * (BOTTOM - TOP - 24),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            base: base
        };
    }

    function resizePopulation() {
        var count = targetCount();
        while (particles.length < count) {
            particles.push(makeParticle());
        }
        if (particles.length > count) {
            particles.length = count;
        }
    }

    function applyTemperature() {
        var scale = speedScale();
        particles.forEach(function (particle) {
            var mag = Math.hypot(particle.vx, particle.vy) || 1;
            var next = particle.base * scale;
            particle.vx = (particle.vx / mag) * next;
            particle.vy = (particle.vy / mag) * next;
        });
    }

    function camera() {
        var fit = window.StemLab.fitCanvas(canvas);
        var scale = Math.min(fit.width / WORLD_W, fit.height / WORLD_H);
        return {
            ctx: fit.ctx,
            width: fit.width,
            height: fit.height,
            scale: scale,
            ox: (fit.width - WORLD_W * scale) / 2,
            oy: (fit.height - WORLD_H * scale) / 2
        };
    }

    function screen(view, x, y) {
        return [view.ox + x * view.scale, view.oy + y * view.scale];
    }

    function pressureIndex() {
        var now = window.performance.now();
        impacts = impacts.filter(function (hit) { return now - hit.t < 1000; });
        var total = 0;
        impacts.forEach(function (hit) { total += hit.impulse; });
        return total;
    }

    function meanSpeed() {
        if (!particles.length) {
            return 0;
        }
        var total = 0;
        particles.forEach(function (particle) { total += Math.hypot(particle.vx, particle.vy); });
        return total / particles.length;
    }

    function publish() {
        document.getElementById("temp-out").textContent = String(Math.round(temperature()));
        document.getElementById("particles-out").textContent = String(targetCount());
        document.getElementById("stat-speed").textContent = meanSpeed().toFixed(0);
        document.getElementById("stat-pressure").textContent = pressureIndex().toFixed(0);
        document.getElementById("stat-ratio").textContent = (temperature() / 300).toFixed(2);
        document.getElementById("stat-status").textContent = userPaused ? "Paused" : "Running";
        var now = window.performance.now();
        if (now - lastLive > 700) {
            lastLive = now;
            var live = document.getElementById("live");
            if (live) {
                live.textContent = "Temperature " + Math.round(temperature()) + " kelvin. Ideal pressure ratio " + (temperature() / 300).toFixed(2) + ".";
            }
        }
    }

    function draw() {
        var view = camera();
        var ctx = view.ctx;
        var origin = screen(view, LEFT, TOP);
        var far = screen(view, RIGHT, BOTTOM);
        ctx.fillStyle = "#071018";
        ctx.fillRect(0, 0, view.width, view.height);
        ctx.fillStyle = "rgba(126, 235, 255, 0.04)";
        ctx.fillRect(origin[0], origin[1], far[0] - origin[0], far[1] - origin[1]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255, 210, 122, " + (0.35 + flash.left) + ")";
        ctx.beginPath();
        ctx.moveTo(origin[0], origin[1]);
        ctx.lineTo(origin[0], far[1]);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 210, 122, " + (0.35 + flash.right) + ")";
        ctx.beginPath();
        ctx.moveTo(far[0], origin[1]);
        ctx.lineTo(far[0], far[1]);
        ctx.stroke();
        ctx.strokeStyle = "rgba(126, 235, 255, " + (0.35 + flash.top) + ")";
        ctx.beginPath();
        ctx.moveTo(origin[0], origin[1]);
        ctx.lineTo(far[0], origin[1]);
        ctx.stroke();
        ctx.strokeStyle = "rgba(126, 235, 255, " + (0.35 + flash.bottom) + ")";
        ctx.beginPath();
        ctx.moveTo(origin[0], far[1]);
        ctx.lineTo(far[0], far[1]);
        ctx.stroke();
        ctx.lineWidth = 1;
        var hot = Math.min(1, temperature() / 900);
        particles.forEach(function (particle) {
            var at = screen(view, particle.x, particle.y);
            var speed = Math.hypot(particle.vx, particle.vy);
            var norm = Math.min(1, speed / (speedScale() * 1.35));
            ctx.fillStyle = "hsl(" + Math.round(205 - norm * 180) + ", 85%, " + Math.round(58 + hot * 8) + "%)";
            ctx.beginPath();
            ctx.arc(at[0], at[1], Math.max(1.5, 2.2 * view.scale), 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function tick(dt) {
        if (!userPaused) {
            var now = window.performance.now();
            particles.forEach(function (particle) {
                particle.x += particle.vx * dt;
                particle.y += particle.vy * dt;
                if (particle.x < LEFT) {
                    particle.x = LEFT;
                    particle.vx = Math.abs(particle.vx);
                    impacts.push({ t: now, impulse: particle.vx });
                    flash.left = 1;
                } else if (particle.x > RIGHT) {
                    particle.x = RIGHT;
                    particle.vx = -Math.abs(particle.vx);
                    impacts.push({ t: now, impulse: Math.abs(particle.vx) });
                    flash.right = 1;
                }
                if (particle.y < TOP) {
                    particle.y = TOP;
                    particle.vy = Math.abs(particle.vy);
                    impacts.push({ t: now, impulse: particle.vy });
                    flash.top = 1;
                } else if (particle.y > BOTTOM) {
                    particle.y = BOTTOM;
                    particle.vy = -Math.abs(particle.vy);
                    impacts.push({ t: now, impulse: Math.abs(particle.vy) });
                    flash.bottom = 1;
                }
            });
            flash.left *= Math.exp(-dt * 5);
            flash.right *= Math.exp(-dt * 5);
            flash.top *= Math.exp(-dt * 5);
            flash.bottom *= Math.exp(-dt * 5);
        }
        publish();
        draw();
    }

    window.StemLab.registerLab({
        id: "gas",
        boot: function () {
            canvas = document.getElementById("stage");
            tempInput = document.getElementById("temperature");
            countInput = document.getElementById("particles");
            userPaused = window.StemLab.reducedMotion();
            resizePopulation();
            loop = window.StemLab.animate(tick);
            var toggle = document.getElementById("toggle-motion");
            function syncToggle() {
                toggle.textContent = userPaused ? "Play" : "Pause";
                toggle.setAttribute("aria-pressed", userPaused ? "true" : "false");
            }
            tempInput.addEventListener("input", function () {
                applyTemperature();
                publish();
                draw();
            });
            countInput.addEventListener("input", function () {
                resizePopulation();
                publish();
                draw();
            });
            toggle.addEventListener("click", function () {
                userPaused = !userPaused;
                syncToggle();
                if (userPaused) {
                    loop.stop();
                    draw();
                } else {
                    loop.start();
                }
            });
            document.getElementById("reset-gas").addEventListener("click", function () {
                particles = [];
                resizePopulation();
                draw();
            });
            document.addEventListener("visibilitychange", function () {
                if (document.hidden) {
                    loop.stop();
                } else if (!userPaused) {
                    loop.start();
                }
            });
            new ResizeObserver(function () { draw(); }).observe(canvas.parentElement);
            syncToggle();
            publish();
            draw();
            if (!userPaused) {
                loop.start();
            }
        },
        getParams: function () {
            return { temperature: temperature(), particles: targetCount() };
        },
        getMeta: function () {
            return {
                temperature: temperature(),
                meanSpeed: Number(meanSpeed().toFixed(2)),
                pressureIndex: Number(pressureIndex().toFixed(2))
            };
        },
        applyParams: function (params) {
            tempInput.value = String(params.temperature || 300);
            countInput.value = String(params.particles || 220);
            applyTemperature();
            resizePopulation();
            publish();
            draw();
        }
    });
}());
