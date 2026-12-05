(function () {
    "use strict";

    var canvas = null;
    var motion = null;
    var reduced = window.StemLab && StemLab.reducedMotion ? StemLab.reducedMotion() : (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    function num(id, fallback) {
        var el = document.getElementById(id);
        var value = el ? Number(el.value) : fallback;
        return Number.isFinite(value) ? value : fallback;
    }

    function put(id, text) {
        var el = document.getElementById(id);
        if (el) {
            el.textContent = text;
        }
    }

    function formula() {
        var angle = num("angle", 45);
        var velocity = num("velocity", 28);
        var incline = num("incline", 15);
        var gravity = num("gravity", 9.80665);
        var theta = angle * Math.PI / 180;
        var alpha = incline * Math.PI / 180;
        var vx = velocity * Math.cos(theta);
        var vy = velocity * Math.sin(theta);
        var lift = vy - vx * Math.tan(alpha);
        var time = gravity > 0 && lift > 0 ? (2 * lift) / gravity : 0;
        var horizontal = vx * time;
        var cosine = Math.cos(alpha);
        var range = Math.abs(cosine) > 1e-9 ? horizontal / cosine : 0;
        var flatTime = gravity > 0 && vy > 0 ? (2 * vy) / gravity : 0;
        var flat = Math.max(0, vx * flatTime);
        return {
            angle: angle,
            velocity: velocity,
            incline: incline,
            gravity: gravity,
            vx: vx,
            vy: vy,
            alpha: alpha,
            time: time,
            horizontal: horizontal,
            range: Math.max(0, range),
            flat: flat,
            flatTime: flatTime,
            gap: Math.max(0, range) - flat
        };
    }

    function publish(result) {
        put("angle-out", result.angle.toFixed(2));
        put("velocity-out", result.velocity.toFixed(2));
        put("incline-out", result.incline.toFixed(2));
        put("gravity-out", result.gravity.toFixed(5));
        put("stat-time", result.time.toFixed(6) + " s");
        put("stat-horizontal", result.horizontal.toFixed(6) + " m");
        put("stat-range", result.range.toFixed(6) + " m");
        put("stat-flat", result.flat.toFixed(6) + " m");
        put("stat-gap", result.gap.toFixed(6) + " m");
        put("stat-status", "Ready");
        document.querySelectorAll("[data-gravity]").forEach(function (button) {
            button.setAttribute("aria-pressed", Math.abs(Number(button.getAttribute("data-gravity")) - result.gravity) < 0.000001 ? "true" : "false");
        });
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.say) {
            window.StemLab.say("Along the slope this lands " + result.range.toFixed(6) + " m. The same throw on flat ground lands " + result.flat.toFixed(6) + " m.");
        }
        if (window.StemLab.observe) {
            window.StemLab.observe({
                range: result.range,
                time: result.time,
                horizontal: result.horizontal,
                incline: result.incline,
                angle: result.angle
            });
        }
        var live = document.getElementById("live");
        if (live) {
            live.textContent = "Time " + result.time.toFixed(6) + " seconds. Along the slope " + result.range.toFixed(6) + " meters. The same throw on flat ground lands " + result.flat.toFixed(6) + " meters.";
        }
    }

    function draw(result, time) {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        var sky = ctx.createLinearGradient(0, 0, 0, fit.height);
        sky.addColorStop(0, "#10283a");
        sky.addColorStop(1, "#071018");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, fit.width, fit.height);
        var steps = 48;
        var pts = [];
        var flatPts = [];
        var index;
        var peak = 0;
        var low = 0;
        for (index = 0; index <= steps; index += 1) {
            var t = result.time * (index / steps);
            var x = result.vx * t;
            var y = result.vy * t - 0.5 * result.gravity * t * t;
            pts.push({ x: x, y: y });
            var tf = result.flatTime * (index / steps);
            var fx = result.vx * tf;
            var fy = result.vy * tf - 0.5 * result.gravity * tf * tf;
            flatPts.push({ x: fx, y: fy });
            peak = Math.max(peak, y, fy);
            low = Math.min(low, y, fy);
        }
        var landX = result.horizontal;
        var landY = landX * Math.tan(result.alpha);
        peak = Math.max(peak, landY, 1);
        low = Math.min(low, landY, 0);
        var spanX = Math.max(landX, result.flat, 1);
        var spanY = Math.max(peak - low, 1);
        var scale = Math.min((fit.width - 80) / spanX, (fit.height - 80) / spanY);
        var originX = 48;
        var originY = fit.height - 40 + low * scale;
        function screen(x, y) {
            return [originX + x * scale, originY - y * scale];
        }
        ctx.strokeStyle = "#8ee0b8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        var start = screen(0, 0);
        var end = screen(landX, landY);
        ctx.moveTo(start[0], start[1]);
        ctx.lineTo(end[0] + Math.cos(result.alpha) * 36, end[1] - Math.sin(result.alpha) * 36);
        ctx.stroke();
        ctx.strokeStyle = "rgba(200, 184, 255, 0.75)";
        ctx.setLineDash([2, 6]);
        ctx.beginPath();
        flatPts.forEach(function (pt, at) {
            var p = screen(pt.x, pt.y);
            if (at === 0) {
                ctx.moveTo(p[0], p[1]);
            } else {
                ctx.lineTo(p[0], p[1]);
            }
        });
        ctx.stroke();
        ctx.strokeStyle = "rgba(255, 210, 122, 0.9)";
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        pts.forEach(function (pt, at) {
            var p = screen(pt.x, pt.y);
            if (at === 0) {
                ctx.moveTo(p[0], p[1]);
            } else {
                ctx.lineTo(p[0], p[1]);
            }
        });
        ctx.stroke();
        ctx.setLineDash([]);
        var shown = Math.max(0, Math.min(result.time, time));
        var ball = screen(result.vx * shown, result.vy * shown - 0.5 * result.gravity * shown * shown);
        ctx.fillStyle = "#f4f1ea";
        ctx.beginPath();
        ctx.arc(ball[0], ball[1], 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1;
    }

    function stop() {
        if (motion) {
            motion.stop();
            motion = null;
        }
    }

    function launch() {
        var result = formula();
        publish(result);
        draw(result, reduced ? result.time : 0);
        if (reduced || result.time <= 0) {
            draw(result, result.time);
            if (window.StemLab.note) {
                window.StemLab.note("Landed on the slope", result.range.toFixed(6) + " m along the slope", { range: result.range, incline: result.incline });
            }
            return;
        }
        stop();
        var visual = Math.min(3.2, Math.max(0.8, result.time));
        var elapsed = 0;
        put("stat-status", "In flight");
        motion = window.StemLab.animate(function (dt) {
            elapsed += dt;
            var done = elapsed >= visual;
            draw(result, result.time * Math.min(1, elapsed / visual));
            if (done) {
                stop();
                put("stat-status", "Landed");
                if (window.StemLab.note) {
                    window.StemLab.note("Landed on the slope", result.range.toFixed(6) + " m along the slope", { range: result.range, incline: result.incline });
                }
            }
        });
        motion.start();
    }

    function reset() {
        stop();
        var defaults = { angle: 45, velocity: 28, incline: 15, gravity: 9.80665 };
        Object.keys(defaults).forEach(function (id) {
            var el = document.getElementById(id);
            if (el) {
                el.value = String(defaults[id]);
            }
        });
        var result = formula();
        publish(result);
        draw(result, result.time);
    }

    function showMe() {
        document.getElementById("angle").value = "50";
        document.getElementById("velocity").value = "36";
        document.getElementById("incline").value = "20";
        document.getElementById("gravity").value = "9.80665";
        launch();
    }

    window.StemLab.registerLab({
        id: "slope",
        boot: function () {
            canvas = document.getElementById("stage");
            ["angle", "velocity", "incline", "gravity"].forEach(function (id) {
                document.getElementById(id).addEventListener("input", function () {
                    stop();
                    var result = formula();
                    publish(result);
                    draw(result, result.time);
                });
            });
            document.getElementById("launch").addEventListener("click", launch);
            document.getElementById("reset").addEventListener("click", reset);
            document.querySelectorAll("[data-gravity]").forEach(function (button) {
                button.addEventListener("click", function () {
                    stop();
                    document.getElementById("gravity").value = button.getAttribute("data-gravity");
                    var result = formula();
                    publish(result);
                    draw(result, result.time);
                });
            });
            window.StemLab.bindKeys({ " ": launch, r: reset });
            window.StemLab.armShow(showMe);
            new ResizeObserver(function () {
                draw(formula(), formula().time);
            }).observe(canvas.parentElement);
            var result = formula();
            publish(result);
            draw(result, result.time);
        },
        getParams: function () {
            var result = formula();
            return { angle: result.angle, velocity: result.velocity, incline: result.incline, gravity: result.gravity };
        },
        getMeta: function () {
            var result = formula();
            return { time: result.time, horizontal: result.horizontal, range: result.range };
        },
        applyParams: function (params) {
            ["angle", "velocity", "incline", "gravity"].forEach(function (id) {
                if (params[id] !== undefined && document.getElementById(id)) {
                    document.getElementById(id).value = String(params[id]);
                }
            });
            stop();
            var result = formula();
            publish(result);
            draw(result, result.time);
        }
    });
}());
