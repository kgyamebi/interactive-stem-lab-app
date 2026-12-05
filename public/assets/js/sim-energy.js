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
        var mass = num("mass", 1);
        var speed = num("speed", 8);
        var height = num("height", 2);
        var gravity = num("gravity", 9.80665);
        var kinetic = 0.5 * mass * speed * speed;
        var potential = mass * gravity * height;
        var total = kinetic + potential;
        var apex = gravity > 0 ? height + (speed * speed) / (2 * gravity) : height;
        return {
            mass: mass,
            speed: speed,
            height: height,
            gravity: gravity,
            kinetic: kinetic,
            potential: potential,
            total: total,
            apex: apex
        };
    }

    function publish(result) {
        put("mass-out", result.mass.toFixed(2));
        put("speed-out", result.speed.toFixed(2));
        put("height-out", result.height.toFixed(2));
        put("gravity-out", result.gravity.toFixed(5));
        put("stat-kinetic", result.kinetic.toFixed(6) + " J");
        put("stat-potential", result.potential.toFixed(6) + " J");
        put("stat-total", result.total.toFixed(6) + " J");
        put("stat-apex", result.apex.toFixed(6) + " m");
        writeNow(result.kinetic, result.potential);
        put("stat-status", "Ready");
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.say) {
            window.StemLab.say("The total is " + result.total.toFixed(6) + " J, and the highest point is " + result.apex.toFixed(6) + " m.");
        }
        if (window.StemLab.observe) {
            window.StemLab.observe({
                total: result.total,
                kinetic: result.kinetic,
                potential: result.potential,
                apex: result.apex,
                speed: result.speed,
                mass: result.mass
            });
        }
        var live = document.getElementById("live");
        if (live) {
            live.textContent = "Total " + result.total.toFixed(6) + " joules. Apex " + result.apex.toFixed(6) + " meters. Kinetic plus potential stays at that total.";
        }
    }

    function writeNow(kinetic, potential) {
        put("stat-now-ke", kinetic.toFixed(6) + " J");
        put("stat-now-pe", potential.toFixed(6) + " J");
        put("stat-now-sum", (kinetic + potential).toFixed(6) + " J");
    }

    function draw(result, heightNow, speedNow) {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        var sky = ctx.createLinearGradient(0, 0, 0, fit.height);
        sky.addColorStop(0, "#10283a");
        sky.addColorStop(1, "#071018");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, fit.width, fit.height);
        var floor = fit.height - 48;
        var scale = (floor - 40) / Math.max(result.apex, 1);
        ctx.strokeStyle = "#8fb4c8";
        ctx.beginPath();
        ctx.moveTo(40, floor);
        ctx.lineTo(fit.width * 0.48, floor);
        ctx.stroke();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = "rgba(142, 224, 184, 0.7)";
        ctx.beginPath();
        ctx.moveTo(40, floor - result.apex * scale);
        ctx.lineTo(fit.width * 0.48, floor - result.apex * scale);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#f4f1ea";
        ctx.beginPath();
        ctx.arc(fit.width * 0.28, floor - Math.max(0, heightNow) * scale, 12, 0, Math.PI * 2);
        ctx.fill();
        var kinetic = 0.5 * result.mass * speedNow * speedNow;
        var potential = result.mass * result.gravity * Math.max(0, heightNow);
        var total = Math.max(result.total, 0.0001);
        var base = fit.height - 48;
        var bar = 180;
        function column(x, fraction, color) {
            var h = bar * Math.max(0, Math.min(1.2, fraction));
            ctx.fillStyle = color;
            ctx.fillRect(x, base - h, 42, h);
        }
        column(fit.width * 0.62, kinetic / total, "#ffd27a");
        column(fit.width * 0.62 + 58, potential / total, "#8ee0b8");
        ctx.strokeStyle = "#f4f1ea";
        ctx.beginPath();
        ctx.moveTo(fit.width * 0.58, base - bar);
        ctx.lineTo(fit.width * 0.62 + 116, base - bar);
        ctx.stroke();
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
        if (reduced || result.speed <= 0) {
            writeNow(0, result.speed <= 0 ? result.potential : result.total);
            draw(result, result.speed <= 0 ? result.height : result.apex, 0);
            if (window.StemLab.note) {
                window.StemLab.note("Energy", "Total " + result.total.toFixed(6) + " J", { total: result.total, kinetic: result.kinetic, speed: result.speed });
            }
            return;
        }
        stop();
        var duration = result.speed / result.gravity;
        var visual = Math.min(3, Math.max(0.8, duration));
        var elapsed = 0;
        put("stat-status", "Rising");
        motion = window.StemLab.animate(function (dt) {
            elapsed += dt;
            var t = duration * Math.min(1, elapsed / visual);
            var y = result.height + result.speed * t - 0.5 * result.gravity * t * t;
            var v = result.speed - result.gravity * t;
            draw(result, y, v);
            writeNow(0.5 * result.mass * v * v, result.mass * result.gravity * Math.max(0, y));
            if (elapsed >= visual) {
                stop();
                put("stat-status", "At the apex");
                writeNow(0, result.total);
                draw(result, result.apex, 0);
                if (window.StemLab.refreshNotebook) {
                    window.StemLab.refreshNotebook();
                }
                if (window.StemLab.note) {
                    window.StemLab.note("Energy", "Total " + result.total.toFixed(6) + " J", { total: result.total, kinetic: result.kinetic, speed: result.speed });
                }
            }
        });
        motion.start();
    }

    function reset() {
        stop();
        document.getElementById("mass").value = "1";
        document.getElementById("speed").value = "8";
        document.getElementById("height").value = "2";
        document.getElementById("gravity").value = "9.80665";
        var result = formula();
        publish(result);
        draw(result, result.height, result.speed);
    }

    window.StemLab.registerLab({
        id: "energy",
        boot: function () {
            canvas = document.getElementById("stage");
            ["mass", "speed", "height", "gravity"].forEach(function (id) {
                document.getElementById(id).addEventListener("input", function () {
                    stop();
                    var result = formula();
                    publish(result);
                    draw(result, result.height, result.speed);
                });
            });
            document.getElementById("launch").addEventListener("click", launch);
            document.getElementById("reset").addEventListener("click", reset);
            window.StemLab.bindKeys({ " ": launch, r: reset });
            window.StemLab.armShow(function () {
                document.getElementById("speed").value = "12";
                document.getElementById("height").value = "5";
                launch();
            });
            new ResizeObserver(function () {
                var result = formula();
                draw(result, result.height, result.speed);
            }).observe(canvas.parentElement);
            var result = formula();
            publish(result);
            draw(result, result.height, result.speed);
        },
        getParams: function () {
            var result = formula();
            return { mass: result.mass, speed: result.speed, height: result.height, gravity: result.gravity };
        },
        getMeta: function () {
            var result = formula();
            return { kinetic: result.kinetic, potential: result.potential, total: result.total, apex: result.apex };
        },
        applyParams: function (params) {
            ["mass", "speed", "height", "gravity"].forEach(function (id) {
                if (params[id] !== undefined) {
                    document.getElementById(id).value = String(params[id]);
                }
            });
            stop();
            var result = formula();
            publish(result);
            draw(result, result.height, result.speed);
        }
    });
}());
