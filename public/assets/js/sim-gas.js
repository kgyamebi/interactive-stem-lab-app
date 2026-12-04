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
    var saidTemp = -1;

    function temperature() {
        return Number(tempInput.value) || 300;
    }

    function targetCount() {
        return Number(countInput.value) || 220;
    }

    function theoryMean() {
        return 165 * Math.sqrt(temperature() / 300);
    }

    function sigma() {
        return theoryMean() / Math.sqrt(Math.PI / 2);
    }

    function gaussian() {
        var u = Math.random() || 1e-12;
        var v = Math.random();
        return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    }

    function makeParticle() {
        var spread = sigma();
        return {
            x: LEFT + 12 + Math.random() * (RIGHT - LEFT - 24),
            y: TOP + 12 + Math.random() * (BOTTOM - TOP - 24),
            vx: gaussian() * spread,
            vy: gaussian() * spread,
            sigma: spread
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
        var spread = sigma();
        particles.forEach(function (particle) {
            var prev = particle.sigma || spread;
            var ratio = spread / prev;
            particle.vx *= ratio;
            particle.vy *= ratio;
            particle.sigma = spread;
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
        var measured = meanSpeed();
        var theory = theoryMean();
        document.getElementById("stat-speed").textContent = measured.toFixed(2);
        var theoryEl = document.getElementById("stat-theory");
        if (theoryEl) {
            theoryEl.textContent = theory.toFixed(2);
        }
        var errorEl = document.getElementById("stat-error");
        if (errorEl) {
            var error = theory > 0 ? ((measured - theory) / theory) * 100 : 0;
            errorEl.textContent = (error >= 0 ? "+" : "") + error.toFixed(2) + "%";
        }
        document.getElementById("stat-pressure").textContent = pressureIndex().toFixed(0);
        document.getElementById("stat-ratio").textContent = (temperature() / 300).toFixed(2);
        document.getElementById("stat-status").textContent = userPaused ? "Paused" : "Running";
        var kelvin = Math.round(temperature());
        if (kelvin !== saidTemp && window.StemLab.say) {
            saidTemp = kelvin;
            window.StemLab.say("At " + kelvin + " K these particles should average about " + theory.toFixed(0) + " on this scale. Heat is faster motion, which is why a sealed bottle feels tighter in the sun.");
        }
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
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
            var norm = Math.min(1, speed / (sigma() * 2.2));
            ctx.fillStyle = "hsl(" + Math.round(205 - norm * 180) + ", 85%, " + Math.round(58 + hot * 8) + "%)";
            ctx.beginPath();
            ctx.arc(at[0], at[1], Math.max(1.5, 2.2 * view.scale), 0, Math.PI * 2);
            ctx.fill();
        });
        var bins = [];
        var bin;
        for (bin = 0; bin < 12; bin += 1) {
            bins.push(0);
        }
        var spread = sigma();
        var cap = Math.max(1, spread * 4);
        var expected = [];
        particles.forEach(function (particle) {
            var speed = Math.hypot(particle.vx, particle.vy);
            var slot = Math.min(11, Math.floor((speed / cap) * 12));
            bins[slot] += 1;
        });
        var width = cap / 12;
        var maxBin = 1;
        for (bin = 0; bin < 12; bin += 1) {
            var lo = bin * width;
            var hi = lo + width;
            var count = particles.length * (Math.exp(-(lo * lo) / (2 * spread * spread)) - Math.exp(-(hi * hi) / (2 * spread * spread)));
            expected.push(count);
            if (bins[bin] > maxBin) {
                maxBin = bins[bin];
            }
            if (count > maxBin) {
                maxBin = count;
            }
        }
        var histW = Math.min(168, view.width * 0.24);
        var histH = 44;
        var x0 = view.width - histW - 18;
        var base = view.height - 16;
        ctx.fillStyle = "rgba(7, 16, 24, 0.62)";
        ctx.fillRect(x0 - 8, base - histH - 20, histW + 16, histH + 28);
        ctx.fillStyle = "rgba(215, 228, 255, 0.82)";
        ctx.font = "12px sans-serif";
        ctx.fillText("Speed spread", x0, base - histH - 6);
        bins.forEach(function (count, index) {
            var barH = (count / maxBin) * histH;
            var slotW = histW / 12 - 2;
            ctx.fillStyle = "hsl(" + Math.round(205 - (index / 11) * 170) + ", 82%, 64%)";
            ctx.fillRect(x0 + index * (histW / 12), base - barH, slotW, barH);
            var theoryH = (expected[index] / maxBin) * histH;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
            ctx.strokeRect(x0 + index * (histW / 12), base - theoryH, slotW, Math.max(theoryH, 0.5));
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
            tempInput.addEventListener("change", function () {
                if (window.StemLab.note) {
                    var measured = meanSpeed();
                    var theory = theoryMean();
                    window.StemLab.note("Temperature", Math.round(temperature()) + " K · mean " + measured.toFixed(2) + " · theory " + theory.toFixed(2), {
                        temperature: temperature(),
                        mean: measured,
                        theory: theory,
                        error: theory > 0 ? ((measured - theory) / theory) * 100 : 0,
                        ratio: temperature() / 300
                    });
                }
            });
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
                publish();
                if (userPaused) {
                    loop.stop();
                    draw();
                } else {
                    loop.start();
                }
            });
            document.getElementById("reset-gas").addEventListener("click", function () {
                particles = [];
                impacts = [];
                flash = { left: 0, right: 0, top: 0, bottom: 0 };
                resizePopulation();
                publish();
                draw();
            });
            window.StemLab.bindKeys({
                " ": function () { toggle.click(); }
            });
            document.addEventListener("visibilitychange", function () {
                if (document.hidden) {
                    loop.stop();
                } else if (!userPaused) {
                    loop.start();
                }
            });
            async function showMe() {
                var cold = 110;
                var hot = 820;
                if (window.StemLab.reducedMotion()) {
                    tempInput.value = String(hot);
                    tempInput.dispatchEvent(new Event("input", { bubbles: true }));
                    window.StemLab.say("Hot. The same particles are simply moving faster. That is the whole of temperature.", true);
                    window.StemLab.remember("gas-heat", "Cold, then hot", "Raising the temperature sped the same particles up. The mean follows √T.");
                    return;
                }
                tempInput.value = String(cold);
                tempInput.dispatchEvent(new Event("input", { bubbles: true }));
                window.StemLab.say("Cold. Watch the same particles as the chamber warms.", true);
                var step = cold;
                while (step < hot) {
                    await window.StemLab.pause(70);
                    step = Math.min(hot, step + 45);
                    tempInput.value = String(step);
                    tempInput.dispatchEvent(new Event("input", { bubbles: true }));
                }
                window.StemLab.say("Hot. Nothing was added. The particles are just faster, and the white outline is the shape their speeds should make.", true);
                window.StemLab.remember("gas-heat", "Cold, then hot", "The same particles sped up as the chamber warmed. Mean speed follows √T.");
                var hotMean = meanSpeed();
                var hotTheory = theoryMean();
                window.StemLab.note("Heated", hot + " K. Theory mean " + hotTheory.toFixed(2) + ". Sample error " + document.getElementById("stat-error").textContent + ".", {
                    temperature: temperature(),
                    mean: hotMean,
                    theory: hotTheory,
                    error: hotTheory > 0 ? ((hotMean - hotTheory) / hotTheory) * 100 : 0,
                    ratio: temperature() / 300
                });
            }
            window.StemLab.armShow(showMe);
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
