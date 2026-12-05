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
        var stiffness = num("stiffness", 20);
        var amplitude = num("amplitude", 0.4);
        var period = 2 * Math.PI * Math.sqrt(mass / stiffness);
        var energy = 0.5 * stiffness * amplitude * amplitude;
        return { mass: mass, stiffness: stiffness, amplitude: amplitude, period: period, energy: energy };
    }

    function publish(result) {
        put("mass-out", result.mass.toFixed(2));
        put("stiffness-out", result.stiffness.toFixed(2));
        put("amplitude-out", result.amplitude.toFixed(2));
        put("stat-period", result.period.toFixed(6) + " s");
        put("stat-energy", result.energy.toFixed(6) + " J");
        writeMotion(result, result.amplitude, 0);
        put("stat-status", "Ready");
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.say) {
            window.StemLab.say("One oscillation takes " + result.period.toFixed(6) + " s.");
        }
        if (window.StemLab.observe) {
            window.StemLab.observe({
                period: result.period,
                energy: result.energy,
                amplitude: result.amplitude,
                mass: result.mass,
                stiffness: result.stiffness
            });
        }
        var live = document.getElementById("live");
        if (live) {
            live.textContent = "Period " + result.period.toFixed(6) + " seconds. Energy " + result.energy.toFixed(6) + " joules, and it stays there through the swing.";
        }
    }

    function writeMotion(result, position, speed) {
        put("stat-position", position.toFixed(6) + " m");
        var live = 0.5 * result.stiffness * position * position + 0.5 * result.mass * speed * speed;
        put("stat-live", live.toFixed(6) + " J");
    }

    function draw(result, displacement) {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        ctx.fillStyle = "#071018";
        ctx.fillRect(0, 0, fit.width, fit.height);
        var mid = fit.height * 0.5;
        var origin = 70;
        var span = Math.max(120, (fit.width - 180) / Math.max(result.amplitude, 0.2));
        var x = origin + (displacement + result.amplitude) * span * 0.45;
        ctx.strokeStyle = "#9fd7ea";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(origin, mid);
        var coils = 12;
        var i;
        for (i = 1; i <= coils; i += 1) {
            var px = origin + ((x - origin) * i) / coils;
            var py = mid + (i % 2 === 0 ? -14 : 14);
            ctx.lineTo(px, py);
        }
        ctx.lineTo(x, mid);
        ctx.stroke();
        ctx.fillStyle = "#f4f1ea";
        ctx.fillRect(x, mid - 22, 44, 44);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.moveTo(origin + result.amplitude * span * 0.45, mid - 36);
        ctx.lineTo(origin + result.amplitude * span * 0.45, mid + 36);
        ctx.moveTo(origin + result.amplitude * span * 0.9, mid - 36);
        ctx.lineTo(origin + result.amplitude * span * 0.9, mid + 36);
        ctx.stroke();
        ctx.setLineDash([]);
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
        if (reduced) {
            draw(result, result.amplitude);
            if (window.StemLab.note) {
                window.StemLab.note("Released", "Period " + result.period.toFixed(6) + " s", { period: result.period, amplitude: result.amplitude });
            }
            return;
        }
        stop();
        var elapsed = 0;
        var omega = (2 * Math.PI) / result.period;
        put("stat-status", "Oscillating");
        motion = window.StemLab.animate(function (dt) {
            elapsed += dt;
            var position = result.amplitude * Math.cos(omega * elapsed);
            var speed = -result.amplitude * omega * Math.sin(omega * elapsed);
            draw(result, position);
            writeMotion(result, position, speed);
            if (elapsed >= result.period) {
                stop();
                put("stat-status", "One period");
                writeMotion(result, result.amplitude, 0);
                draw(result, result.amplitude);
                if (window.StemLab.refreshNotebook) {
                    window.StemLab.refreshNotebook();
                }
                if (window.StemLab.note) {
                    window.StemLab.note("Released", "Period " + result.period.toFixed(6) + " s", { period: result.period, amplitude: result.amplitude });
                }
            }
        });
        motion.start();
    }

    function reset() {
        stop();
        document.getElementById("mass").value = "1";
        document.getElementById("stiffness").value = "20";
        document.getElementById("amplitude").value = "0.4";
        var result = formula();
        publish(result);
        draw(result, result.amplitude);
    }

    window.StemLab.registerLab({
        id: "spring",
        boot: function () {
            canvas = document.getElementById("stage");
            ["mass", "stiffness", "amplitude"].forEach(function (id) {
                document.getElementById(id).addEventListener("input", function () {
                    stop();
                    var result = formula();
                    publish(result);
                    draw(result, result.amplitude);
                });
            });
            document.getElementById("launch").addEventListener("click", launch);
            document.getElementById("reset").addEventListener("click", reset);
            window.StemLab.bindKeys({ " ": launch, r: reset });
            window.StemLab.armShow(function () {
                document.getElementById("stiffness").value = "16";
                document.getElementById("amplitude").value = "0.8";
                launch();
            });
            new ResizeObserver(function () {
                draw(formula(), formula().amplitude);
            }).observe(canvas.parentElement);
            var result = formula();
            publish(result);
            draw(result, result.amplitude);
        },
        getParams: function () {
            var result = formula();
            return { mass: result.mass, stiffness: result.stiffness, amplitude: result.amplitude };
        },
        getMeta: function () {
            var result = formula();
            return { period: result.period, energy: result.energy };
        },
        applyParams: function (params) {
            ["mass", "stiffness", "amplitude"].forEach(function (id) {
                if (params[id] !== undefined) {
                    document.getElementById(id).value = String(params[id]);
                }
            });
            stop();
            var result = formula();
            publish(result);
            draw(result, result.amplitude);
        }
    });
}());
