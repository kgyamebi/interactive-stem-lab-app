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
        var height = num("height", 8);
        var restitution = num("restitution", 0.8);
        var gravity = num("gravity", 9.80665);
        var next = restitution * restitution * height;
        var second = restitution * restitution * next;
        var third = restitution * restitution * second;
        var fall = gravity > 0 && height > 0 ? Math.sqrt((2 * height) / gravity) : 0;
        return { height: height, restitution: restitution, gravity: gravity, next: next, second: second, third: third, fall: fall };
    }

    function publish(result) {
        put("height-out", result.height.toFixed(2));
        put("restitution-out", result.restitution.toFixed(2));
        put("gravity-out", result.gravity.toFixed(5));
        put("stat-next", result.next.toFixed(6) + " m");
        put("stat-second", result.second.toFixed(6) + " m");
        put("stat-third", result.third.toFixed(6) + " m");
        put("stat-fall", result.fall.toFixed(6) + " s");
        put("stat-status", "Ready");
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.say) {
            window.StemLab.say("The apexes are " + result.next.toFixed(6) + " m, then " + result.second.toFixed(6) + " m, then " + result.third.toFixed(6) + " m.");
        }
        if (window.StemLab.observe) {
            window.StemLab.observe({
                next: result.next,
                height: result.height,
                restitution: result.restitution,
                fall: result.fall
            });
        }
        var live = document.getElementById("live");
        if (live) {
            live.textContent = "Next height " + result.next.toFixed(6) + " meters, then " + result.second.toFixed(6) + " meters, then " + result.third.toFixed(6) + " meters. Fall time " + result.fall.toFixed(6) + " seconds.";
        }
    }

    function draw(result, heightNow) {
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        var sky = ctx.createLinearGradient(0, 0, 0, fit.height);
        sky.addColorStop(0, "#10283a");
        sky.addColorStop(1, "#071018");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, fit.width, fit.height);
        var floor = fit.height - 46;
        var scale = (floor - 36) / Math.max(result.height, 1);
        function yOf(height) {
            return floor - height * scale;
        }
        ctx.strokeStyle = "#8fb4c8";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(36, floor);
        ctx.lineTo(fit.width - 36, floor);
        ctx.stroke();
        ctx.setLineDash([5, 6]);
        [["#8ee0b8", result.next, 0.58], ["#9fd7ea", result.second, 0.68], ["rgba(255,255,255,0.35)", result.third, 0.78]].forEach(function (mark) {
            ctx.strokeStyle = mark[0];
            ctx.beginPath();
            ctx.moveTo(fit.width * mark[2], yOf(mark[1]));
            ctx.lineTo(fit.width - 36, yOf(mark[1]));
            ctx.stroke();
        });
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(255, 210, 122, 0.45)";
        ctx.beginPath();
        ctx.moveTo(fit.width * 0.38, yOf(result.height));
        ctx.lineTo(fit.width * 0.38, floor);
        ctx.stroke();
        ctx.fillStyle = "#f4f1ea";
        ctx.beginPath();
        ctx.arc(fit.width * 0.38, yOf(Math.max(0, heightNow)), 10, 0, Math.PI * 2);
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
        if (reduced) {
            draw(result, result.next);
            if (window.StemLab.note) {
                window.StemLab.note("Bounced", "Next height " + result.next.toFixed(6) + " m", { next: result.next, height: result.height, restitution: result.restitution });
            }
            return;
        }
        stop();
        var elapsed = 0;
        var fall = Math.max(result.fall, 0.2);
        var rise = result.restitution > 0 ? fall * result.restitution : 0;
        put("stat-status", "Falling");
        motion = window.StemLab.animate(function (dt) {
            elapsed += dt;
            var y;
            if (elapsed <= fall) {
                var t = elapsed;
                y = result.height - 0.5 * result.gravity * t * t;
            } else if (elapsed <= fall + rise) {
                var up = elapsed - fall;
                var speed = result.restitution * Math.sqrt(2 * result.gravity * result.height);
                y = speed * up - 0.5 * result.gravity * up * up;
            } else {
                y = result.next;
            }
            draw(result, y);
            if (elapsed >= fall + rise) {
                stop();
                put("stat-status", "Settled");
                draw(result, result.next);
                if (window.StemLab.note) {
                    window.StemLab.note("Bounced", "Next height " + result.next.toFixed(6) + " m", { next: result.next, height: result.height, restitution: result.restitution });
                }
            }
        });
        motion.start();
    }

    function reset() {
        stop();
        document.getElementById("height").value = "8";
        document.getElementById("restitution").value = "0.8";
        document.getElementById("gravity").value = "9.80665";
        var result = formula();
        publish(result);
        draw(result, result.height);
    }

    window.StemLab.registerLab({
        id: "bounce",
        boot: function () {
            canvas = document.getElementById("stage");
            ["height", "restitution", "gravity"].forEach(function (id) {
                document.getElementById(id).addEventListener("input", function () {
                    stop();
                    var result = formula();
                    publish(result);
                    draw(result, result.height);
                });
            });
            document.getElementById("launch").addEventListener("click", launch);
            document.getElementById("reset").addEventListener("click", reset);
            window.StemLab.bindKeys({ " ": launch, r: reset });
            window.StemLab.armShow(function () {
                document.getElementById("height").value = "12";
                document.getElementById("restitution").value = "0.6";
                launch();
            });
            new ResizeObserver(function () {
                var result = formula();
                draw(result, result.height);
            }).observe(canvas.parentElement);
            var result = formula();
            publish(result);
            draw(result, result.height);
        },
        getParams: function () {
            var result = formula();
            return { height: result.height, restitution: result.restitution, gravity: result.gravity };
        },
        getMeta: function () {
            var result = formula();
            return { next_height: result.next, fall_time: result.fall };
        },
        applyParams: function (params) {
            ["height", "restitution", "gravity"].forEach(function (id) {
                if (params[id] !== undefined) {
                    document.getElementById(id).value = String(params[id]);
                }
            });
            stop();
            var result = formula();
            publish(result);
            draw(result, result.height);
        }
    });
}());
