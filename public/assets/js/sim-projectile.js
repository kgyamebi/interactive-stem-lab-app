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
        gravity: 9.80665,
        flying: false,
        landed: false,
        t: 0,
        trail: [],
        shot: null,
        ghost: null
    };
    var lastLive = 0;
    var demoToken = 0;
    var previousLanding = null;

    function numberValue(input, fallback) {
        var value = Number(input.value);
        return Number.isFinite(value) ? value : fallback;
    }

    function readControls() {
        state.angle = numberValue(angleInput, 55);
        state.velocity = numberValue(velocityInput, 28);
        state.gravity = numberValue(gravityInput, 9.80665);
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

    function flightReadout() {
        var shot = activeShot();
        if (state.flying && state.shot) {
            var rise = state.shot.vy * state.t - 0.5 * state.shot.gravity * state.t * state.t;
            return {
                time: state.t,
                height: Math.max(0, rise),
                distance: state.shot.vx * state.t
            };
        }
        return shot;
    }

    function writeOutputs() {
        document.getElementById("angle-out").textContent = state.angle.toFixed(2);
        document.getElementById("velocity-out").textContent = state.velocity.toFixed(2);
        document.getElementById("gravity-out").textContent = state.gravity.toFixed(5);
        var shown = flightReadout();
        document.getElementById("stat-time").textContent = shown.time.toFixed(6) + " s";
        document.getElementById("stat-height").textContent = shown.height.toFixed(6) + " m";
        document.getElementById("stat-range").textContent = shown.distance.toFixed(6) + " m";
        var status = state.flying ? "In flight" : (state.landed ? "Landed" : "Ready");
        document.getElementById("stat-status").textContent = status;
        document.querySelectorAll("[data-gravity]").forEach(function (button) {
            var preset = Number(button.getAttribute("data-gravity"));
            button.setAttribute("aria-pressed", Math.abs(preset - state.gravity) < 0.000001 ? "true" : "false");
        });
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.refreshNotebook) {
            window.StemLab.refreshNotebook();
        }
        if (window.StemLab.say) {
            if (state.flying) {
                window.StemLab.say("Still in the air, " + shown.height.toFixed(1) + " m up, and " + shown.distance.toFixed(1) + " m along the ground so far.");
            } else if (state.landed && state.shot) {
                window.StemLab.say("Landed after " + state.shot.time.toFixed(6) + " s, " + window.StemLab.moment(state.shot.time) + ". It travelled " + state.shot.distance.toFixed(6) + " m, " + window.StemLab.span(state.shot.distance) + ".", true);
            } else {
                window.StemLab.say("This setup stays up for " + shown.time.toFixed(6) + " s, " + window.StemLab.moment(shown.time) + ", and lands " + shown.distance.toFixed(6) + " m away, " + window.StemLab.span(shown.distance) + ".");
            }
        }
    }

    function announce(force) {
        var now = window.performance.now();
        if (!force && now - lastLive < 600) {
            return;
        }
        lastLive = now;
        var shown = flightReadout();
        var live = document.getElementById("live");
        if (live) {
            var lead = state.flying ? "In flight. " : (state.landed ? "Landed. " : "");
            live.textContent = lead + "Time " + shown.time.toFixed(6) + " seconds, height " + shown.height.toFixed(6) + " meters, distance " + shown.distance.toFixed(6) + " meters.";
        }
    }

    function draw() {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        var width = fit.width;
        var height = fit.height;
        var shot = activeShot();
        var frame = scene(fit, shot);
        var pad = frame.pad;
        var ground = frame.ground;
        var spanX = frame.spanX;
        function point(x, y) {
            return [pad + x * frame.scale, ground - y * frame.scale];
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

        if (state.ghost && state.ghost.length > 1) {
            ctx.strokeStyle = "rgba(200, 184, 255, 0.55)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            state.ghost.forEach(function (sample, index) {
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

        ctx.strokeStyle = "rgba(255, 210, 122, 0.85)";
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        var step;
        var peak = null;
        for (step = 0; step <= 40; step += 1) {
            var t = shot.time * (step / 40);
            var px = shot.vx * t;
            var py = shot.vy * t - 0.5 * (shot.gravity || state.gravity) * t * t;
            if (step === 20) {
                peak = point(px, Math.max(py, 0));
            }
            var screen = point(px, Math.max(py, 0));
            if (step === 0) {
                ctx.moveTo(screen[0], screen[1]);
            } else {
                ctx.lineTo(screen[0], screen[1]);
            }
        }
        ctx.stroke();
        ctx.setLineDash([]);
        if (peak) {
            ctx.fillStyle = "#ffd27a";
            ctx.fillRect(peak[0] - 3, peak[1] - 3, 6, 6);
        }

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

    function scene(fit, shot) {
        var pad = 70;
        var ground = fit.height - 46;
        var spanX = Math.max(shot.distance, shot.height * 0.45, 8);
        var spanY = Math.max(shot.height, 4);
        (state.ghost || []).forEach(function (sample) {
            spanX = Math.max(spanX, sample.x);
            spanY = Math.max(spanY, sample.y);
        });
        return {
            pad: pad,
            ground: ground,
            spanX: spanX,
            scale: Math.min((fit.width - pad - 28) / spanX, (ground - 28) / spanY)
        };
    }

    function launch() {
        readControls();
        if (state.trail.length > 1) {
            state.ghost = state.trail.slice();
        }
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

    function abandon() {
        state.flying = false;
        state.landed = false;
        state.t = 0;
        state.trail = [];
        state.shot = null;
        if (loop) {
            loop.stop();
        }
    }

    function reset() {
        demoToken += 1;
        abandon();
        state.ghost = null;
        readControls();
        writeOutputs();
        draw();
        loop.stop();
        announce(true);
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
        var y = state.shot.vy * state.t - 0.5 * state.shot.gravity * state.t * state.t;
        state.trail.push({
            x: state.shot.vx * state.t,
            y: Math.max(0, y)
        });
        writeOutputs();
        announce(false);
        draw();
        if (!state.flying) {
            announce(true);
            if (state.shot && window.StemLab.note) {
                var delta = "";
                if (previousLanding) {
                    var change = state.shot.distance - previousLanding.distance;
                    delta = " · " + (change >= 0 ? "+" : "") + change.toFixed(6) + " m vs the previous landing";
                }
                window.StemLab.note("Landed", state.shot.time.toFixed(6) + " s · " + state.shot.distance.toFixed(6) + " m · g " + state.shot.gravity.toFixed(5) + delta, {
                    distance: state.shot.distance,
                    time: state.shot.time,
                    gravity: state.shot.gravity
                });
                previousLanding = { distance: state.shot.distance, time: state.shot.time };
            }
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
                        if (state.flying) {
                            abandon();
                        } else {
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
            canvas.addEventListener("pointerdown", function (event) {
                if (state.flying) {
                    return;
                }
                var fit = window.StemLab.fitCanvas(canvas);
                var frame = scene(fit, activeShot());
                var bounds = canvas.getBoundingClientRect();
                var dx = (event.clientX - bounds.left) - frame.pad;
                var dy = frame.ground - (event.clientY - bounds.top);
                if (dx < 12) {
                    return;
                }
                var degrees = Math.atan2(Math.max(dy, 0), dx) * 180 / Math.PI;
                angleInput.value = String(Math.max(0, Math.min(90, Math.round(degrees * 100) / 100)));
                state.shot = null;
                readControls();
                writeOutputs();
                draw();
                announce(true);
            });
            window.StemLab.bindKeys({
                " ": launch,
                r: reset
            });
            document.querySelectorAll("[data-gravity]").forEach(function (button) {
                button.addEventListener("click", function () {
                    gravityInput.value = button.getAttribute("data-gravity");
                    if (state.flying) {
                        abandon();
                    } else {
                        state.shot = null;
                    }
                    readControls();
                    writeOutputs();
                    draw();
                    announce(true);
                });
            });
            async function showMe() {
                var my = ++demoToken;
                angleInput.value = "42";
                velocityInput.value = "18";
                gravityInput.value = "9.80665";
                state.shot = null;
                readControls();
                writeOutputs();
                draw();
                window.StemLab.say("A throw on Earth. Count how long it stays up.", true);
                launch();
                await window.StemLab.until(function () { return my !== demoToken || !state.flying; }, 8000);
                if (my !== demoToken || !state.shot) {
                    return;
                }
                var earthTime = state.shot.time;
                gravityInput.value = "1.62";
                readControls();
                window.StemLab.say("Same angle, same speed, Moon gravity. The violet trail is Earth.", true);
                launch();
                await window.StemLab.until(function () { return my !== demoToken || !state.flying; }, 12000);
                if (my !== demoToken || !state.shot) {
                    return;
                }
                var factor = state.shot.time / (earthTime || 1);
                window.StemLab.say("On the Moon that throw stays up " + factor.toFixed(1) + " times longer. The violet trail is where it would have landed on Earth.", true);
                window.StemLab.remember("projectile-worlds", "Earth and the Moon", "The same throw stayed up " + factor.toFixed(1) + " times longer on the Moon.");
            }
            window.StemLab.armShow(showMe);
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
