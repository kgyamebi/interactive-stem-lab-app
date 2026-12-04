(function () {
    "use strict";

    var canvas = null;
    var angleInput = null;
    var velocityInput = null;
    var gravityInput = null;
    var loop = null;
    var state = {
        angle: 55,
        velocity: 28,
        gravity: 9.81,
        flying: false,
        landed: false,
        t: 0,
        trail: [],
        shot: null
    };
    var lastLive = 0;

    function numberValue(input, fallback) {
        var value = Number(input.value);
        return Number.isFinite(value) ? value : fallback;
    }

    function readControls() {
        state.angle = numberValue(angleInput, 55);
        state.velocity = numberValue(velocityInput, 28);
        state.gravity = numberValue(gravityInput, 9.81);
    }

    function physics(angle, velocity, gravity) {
        var radians = angle * Math.PI / 180;
        var vx = velocity * Math.cos(radians);
        var vy = velocity * Math.sin(radians);
        var time = gravity > 0 ? (2 * vy) / gravity : 0;
        var height = gravity > 0 ? (vy * vy) / (2 * gravity) : 0;
        return {
            vx: vx,
            vy: vy,
            time: time,
            height: height,
            distance: vx * time
        };
    }

    function activeShot() {
        return state.shot || physics(state.angle, state.velocity, state.gravity);
    }

    function writeOutputs() {
        document.getElementById("angle-out").textContent = String(Math.round(state.angle));
        document.getElementById("velocity-out").textContent = String(Math.round(state.velocity));
        document.getElementById("gravity-out").textContent = state.gravity.toFixed(2);
        var shot = activeShot();
        document.getElementById("stat-time").textContent = shot.time.toFixed(2) + " s";
        document.getElementById("stat-height").textContent = shot.height.toFixed(2) + " m";
        document.getElementById("stat-range").textContent = shot.distance.toFixed(2) + " m";
        var status = state.flying ? "In flight" : (state.landed ? "Landed" : "Ready");
        document.getElementById("stat-status").textContent = status;
    }

    function announce(force) {
        var now = window.performance.now();
        if (!force && now - lastLive < 600) {
            return;
        }
        lastLive = now;
        var shot = activeShot();
        var live = document.getElementById("live");
        if (live) {
            live.textContent = "Time " + shot.time.toFixed(2) + " seconds, max height " + shot.height.toFixed(2) + " meters, distance " + shot.distance.toFixed(2) + " meters.";
        }
    }

    function draw() {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        var width = fit.width;
        var height = fit.height;
        var shot = activeShot();
        var pad = 70;
        var ground = height - 46;
        var spanX = Math.max(shot.distance, shot.height * 0.45, 8);
        var spanY = Math.max(shot.height, 4);
        var scale = Math.min((width - pad - 28) / spanX, (ground - 28) / spanY);
        function point(x, y) {
            return [pad + x * scale, ground - y * scale];
        }

        var sky = ctx.createLinearGradient(0, 0, 0, height);
        sky.addColorStop(0, "#10283a");
        sky.addColorStop(1, "#071018");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = "rgba(143, 180, 200, 0.18)";
        ctx.beginPath();
        var g;
        for (g = 0; g <= spanX; g += spanX / 6) {
            var tick = point(g, 0);
            ctx.moveTo(tick[0], ground);
            ctx.lineTo(tick[0], ground + 8);
        }
        ctx.stroke();
        ctx.strokeStyle = "#8fb4c8";
        ctx.beginPath();
        ctx.moveTo(24, ground);
        ctx.lineTo(width - 16, ground);
        ctx.stroke();

        ctx.save();
        ctx.translate(pad, ground);
        ctx.rotate(-state.angle * Math.PI / 180);
        ctx.fillStyle = "#9fd7ea";
        ctx.fillRect(0, -6, 42, 12);
        ctx.restore();
        ctx.fillStyle = "#17344a";
        ctx.beginPath();
        ctx.arc(pad, ground, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#7eebff";
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 210, 122, 0.85)";
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        var step;
        for (step = 0; step <= 40; step += 1) {
            var t = shot.time * (step / 40);
            var px = shot.vx * t;
            var py = shot.vy * t - 0.5 * (shot.gravity || state.gravity) * t * t;
            var screen = point(px, Math.max(py, 0));
            if (step === 0) {
                ctx.moveTo(screen[0], screen[1]);
            } else {
                ctx.lineTo(screen[0], screen[1]);
            }
        }
        ctx.stroke();
        ctx.setLineDash([]);

        if (state.trail.length > 1) {
            ctx.strokeStyle = "#7eebff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            state.trail.forEach(function (sample, index) {
                var at = point(sample.x, sample.y);
                if (index === 0) {
                    ctx.moveTo(at[0], at[1]);
                } else {
                    ctx.lineTo(at[0], at[1]);
                }
            });
            ctx.stroke();
            ctx.lineWidth = 1;
        }

        var marker = state.trail.length ? state.trail[state.trail.length - 1] : { x: 0, y: 0 };
        if (!state.flying && !state.landed) {
            marker = { x: 0, y: 0 };
        }
        var shell = point(marker.x, marker.y);
        var glow = ctx.createRadialGradient(shell[0], shell[1], 0, shell[0], shell[1], 18);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.35, "#9af6ff");
        glow.addColorStop(1, "rgba(126, 235, 255, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(shell[0], shell[1], 18, 0, Math.PI * 2);
        ctx.fill();
    }

    function launch() {
        readControls();
        var shot = physics(state.angle, state.velocity, state.gravity);
        if (shot.time <= 0) {
            return;
        }
        shot.gravity = state.gravity;
        state.shot = shot;
        state.flying = true;
        state.landed = false;
        state.t = 0;
        state.trail = [{ x: 0, y: 0 }];
        writeOutputs();
        loop.start();
    }

    function reset() {
        state.flying = false;
        state.landed = false;
        state.t = 0;
        state.trail = [];
        state.shot = null;
        readControls();
        writeOutputs();
        draw();
        loop.stop();
    }

    function tick(dt) {
        if (!state.flying || !state.shot) {
            draw();
            return;
        }
        var duration = Math.max(state.shot.time, 0.001);
        state.t += dt * (duration / 2.5);
        if (state.t >= duration) {
            state.t = duration;
            state.flying = false;
            state.landed = true;
        }
        var y = state.shot.vy * state.t - 0.5 * state.gravity * state.t * state.t;
        state.trail.push({
            x: state.shot.vx * state.t,
            y: Math.max(0, y)
        });
        writeOutputs();
        announce(false);
        draw();
        if (!state.flying) {
            announce(true);
            loop.stop();
        }
    }

    window.StemLab.registerLab({
        id: "projectile",
        boot: function () {
            canvas = document.getElementById("stage");
            angleInput = document.getElementById("angle");
            velocityInput = document.getElementById("velocity");
            gravityInput = document.getElementById("gravity");
            loop = window.StemLab.animate(tick);
            ["input", "change"].forEach(function (eventName) {
                [angleInput, velocityInput, gravityInput].forEach(function (input) {
                    input.addEventListener(eventName, function () {
                        if (!state.flying) {
                            state.shot = null;
                        }
                        readControls();
                        writeOutputs();
                        draw();
                        announce(true);
                    });
                });
            });
            document.getElementById("launch").addEventListener("click", launch);
            document.getElementById("reset").addEventListener("click", reset);
            document.querySelectorAll("[data-gravity]").forEach(function (button) {
                button.addEventListener("click", function () {
                    gravityInput.value = button.getAttribute("data-gravity");
                    if (!state.flying) {
                        state.shot = null;
                    }
                    readControls();
                    writeOutputs();
                    draw();
                    announce(true);
                });
            });
            new ResizeObserver(function () { draw(); }).observe(canvas.parentElement);
            readControls();
            writeOutputs();
            draw();
            announce(true);
        },
        getParams: function () {
            readControls();
            return { angle: state.angle, velocity: state.velocity, gravity: state.gravity };
        },
        getMeta: function () {
            var shot = physics(state.angle, state.velocity, state.gravity);
            return { time: shot.time, height: shot.height, distance: shot.distance };
        },
        applyParams: function (params) {
            angleInput.value = String(params.angle);
            velocityInput.value = String(params.velocity);
            gravityInput.value = String(params.gravity);
            reset();
        }
    });
}());
