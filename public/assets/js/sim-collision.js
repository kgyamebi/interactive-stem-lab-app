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
        var m1 = num("m1", 1);
        var u1 = num("u1", 4);
        var m2 = num("m2", 2);
        var u2 = num("u2", 0);
        var restitution = num("restitution", 1);
        var total = m1 + m2;
        var approach = u1 - u2;
        var v1 = (m1 * u1 + m2 * u2 - m2 * restitution * approach) / total;
        var v2 = (m1 * u1 + m2 * u2 + m1 * restitution * approach) / total;
        var momentum = m1 * u1 + m2 * u2;
        var after = m1 * v1 + m2 * v2;
        return { m1: m1, u1: u1, m2: m2, u2: u2, restitution: restitution, v1: v1, v2: v2, momentum: momentum, after: after };
    }

    function publish(result) {
        put("m1-out", result.m1.toFixed(2));
        put("u1-out", result.u1.toFixed(2));
        put("m2-out", result.m2.toFixed(2));
        put("u2-out", result.u2.toFixed(2));
        put("restitution-out", result.restitution.toFixed(2));
        put("stat-v1", result.v1.toFixed(6) + " m/s");
        put("stat-v2", result.v2.toFixed(6) + " m/s");
        put("stat-momentum", result.momentum.toFixed(6));
        put("stat-after", result.after.toFixed(6));
        put("stat-status", "Ready");
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.say) {
            window.StemLab.say("After they meet, the second mass moves at " + result.v2.toFixed(6) + " m/s.");
        }
        if (window.StemLab.observe) {
            window.StemLab.observe({
                v2: result.v2,
                v1: result.v1,
                momentum: result.momentum,
                m1: result.m1,
                m2: result.m2,
                restitution: result.restitution,
                u1: result.u1,
                u2: result.u2
            });
        }
        var live = document.getElementById("live");
        if (live) {
            live.textContent = "After the collision, " + result.v1.toFixed(6) + " and " + result.v2.toFixed(6) + " meters per second. Momentum before and after " + result.momentum.toFixed(6) + ".";
        }
    }

    function draw(result, left, right) {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        ctx.fillStyle = "#071018";
        ctx.fillRect(0, 0, fit.width, fit.height);
        var floor = fit.height * 0.62;
        ctx.strokeStyle = "#8fb4c8";
        ctx.beginPath();
        ctx.moveTo(24, floor + 28);
        ctx.lineTo(fit.width - 24, floor + 28);
        ctx.stroke();
        var w1 = 36 + result.m1 * 4;
        var w2 = 36 + result.m2 * 4;
        ctx.fillStyle = "#ffd27a";
        ctx.fillRect(left, floor - 28, w1, 36);
        ctx.fillStyle = "#8ee0b8";
        ctx.fillRect(right, floor - 36, w2, 44);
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
        var width = canvas.getBoundingClientRect().width || 640;
        var w1 = 36 + result.m1 * 4;
        var gap = 28;
        var meet = width * 0.42;
        var left0 = meet - w1 - 80;
        var right0 = meet + gap;
        if (reduced) {
            draw(result, meet - w1, meet + gap + 70);
            if (window.StemLab.note) {
                window.StemLab.note("Collided", "Second speed " + result.v2.toFixed(6) + " m/s", result);
            }
            return;
        }
        stop();
        var elapsed = 0;
        put("stat-status", "In motion");
        motion = window.StemLab.animate(function (dt) {
            elapsed += dt;
            var approachTime = 0.7;
            var left;
            var right;
            if (elapsed < approachTime) {
                var k = elapsed / approachTime;
                left = left0 + (meet - w1 - left0) * k;
                right = right0 + (meet + gap - right0) * k;
            } else {
                var after = elapsed - approachTime;
                left = meet - w1 + result.v1 * after * 28;
                right = meet + gap + result.v2 * after * 28;
            }
            draw(result, left, right);
            if (elapsed >= approachTime + 1.1) {
                stop();
                put("stat-status", "Separated");
                if (window.StemLab.note) {
                    window.StemLab.note("Collided", "Second speed " + result.v2.toFixed(6) + " m/s", {
                        v2: result.v2,
                        v1: result.v1,
                        m1: result.m1,
                        m2: result.m2,
                        restitution: result.restitution,
                        u1: result.u1,
                        u2: result.u2
                    });
                }
            }
        });
        motion.start();
    }

    function reset() {
        stop();
        document.getElementById("m1").value = "1";
        document.getElementById("u1").value = "4";
        document.getElementById("m2").value = "2";
        document.getElementById("u2").value = "0";
        document.getElementById("restitution").value = "1";
        var result = formula();
        publish(result);
        draw(result, 80, 360);
    }

    window.StemLab.registerLab({
        id: "collision",
        boot: function () {
            canvas = document.getElementById("stage");
            ["m1", "u1", "m2", "u2", "restitution"].forEach(function (id) {
                document.getElementById(id).addEventListener("input", function () {
                    stop();
                    var result = formula();
                    publish(result);
                    draw(result, 80, 360);
                });
            });
            document.getElementById("launch").addEventListener("click", launch);
            document.getElementById("reset").addEventListener("click", reset);
            window.StemLab.bindKeys({ " ": launch, r: reset });
            window.StemLab.armShow(function () {
                document.getElementById("m1").value = "1";
                document.getElementById("u1").value = "4";
                document.getElementById("m2").value = "1";
                document.getElementById("u2").value = "0";
                document.getElementById("restitution").value = "1";
                launch();
            });
            new ResizeObserver(function () {
                draw(formula(), 80, 360);
            }).observe(canvas.parentElement);
            var result = formula();
            publish(result);
            draw(result, 80, 360);
        },
        getParams: function () {
            var result = formula();
            return { m1: result.m1, u1: result.u1, m2: result.m2, u2: result.u2, restitution: result.restitution };
        },
        getMeta: function () {
            var result = formula();
            return { v1: result.v1, v2: result.v2, momentum: result.momentum };
        },
        applyParams: function (params) {
            ["m1", "u1", "m2", "u2", "restitution"].forEach(function (id) {
                if (params[id] !== undefined) {
                    document.getElementById(id).value = String(params[id]);
                }
            });
            stop();
            var result = formula();
            publish(result);
            draw(result, 80, 360);
        }
    });
}());
