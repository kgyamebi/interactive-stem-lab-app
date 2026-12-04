(function () {
    "use strict";

    var G = 14000;
    var STEP = 1 / 600;
    var WORLD_W = 1000;
    var WORLD_H = 640;
    var CX = 500;
    var CY = 320;
    var canvas = null;
    var massInput = null;
    var loop = null;
    var planets = [];
    var selected = -1;
    var drag = null;
    var userPaused = false;
    var hue = 168;
    var lastLive = 0;
    var bank = 0;
    var saidCount = -1;
    var stars = [];
    var s;
    for (s = 0; s < 70; s += 1) {
        stars.push({
            x: Math.random() * WORLD_W,
            y: Math.random() * WORLD_H,
            r: Math.random() * 1.4 + 0.3
        });
    }

    function mass() {
        return Number(massInput.value) || 280;
    }

    function accel(planet, starMass) {
        var dx = CX - planet.x;
        var dy = CY - planet.y;
        var r2 = dx * dx + dy * dy;
        var r = Math.sqrt(r2);
        if (r < 34) {
            return { ax: 0, ay: 0, r: r, swallow: true };
        }
        var magnitude = G * starMass / r2;
        return { ax: magnitude * dx / r, ay: magnitude * dy / r, r: r, swallow: false };
    }

    function spawn(x, y) {
        if (planets.length >= 8) {
            window.StemLab.toast("The bench is full.");
            return;
        }
        var dx = x - CX;
        var dy = y - CY;
        var r = Math.hypot(dx, dy);
        if (r < 70 || r > 430) {
            return;
        }
        var speed = Math.sqrt(G * mass() / r);
        hue = (hue + 47) % 360;
        var planet = {
            x: x,
            y: y,
            vx: (-dy / r) * speed,
            vy: (dx / r) * speed,
            trail: [],
            hue: hue,
            e0: 0
        };
        planet.e0 = specificEnergy(planet, mass());
        planets.push(planet);
        selected = planets.length - 1;
        publish();
    }

    function specificEnergy(planet, starMass) {
        var r = Math.hypot(planet.x - CX, planet.y - CY);
        if (r < 1) {
            return 0;
        }
        return 0.5 * (planet.vx * planet.vx + planet.vy * planet.vy) - G * starMass / r;
    }

    function rebaseline() {
        var starMass = mass();
        planets.forEach(function (planet) {
            planet.e0 = specificEnergy(planet, starMass);
        });
    }

    function placeOnCircle(planet) {
        var dx = planet.x - CX;
        var dy = planet.y - CY;
        var r = Math.hypot(dx, dy);
        if (r < 70 || r > 430) {
            return false;
        }
        var speed = Math.sqrt(G * mass() / r);
        planet.vx = (-dy / r) * speed;
        planet.vy = (dx / r) * speed;
        planet.trail = [];
        planet.e0 = specificEnergy(planet, mass());
        return true;
    }

    function randomPlanet() {
        var radius = 120 + Math.random() * 180;
        var angle = Math.random() * Math.PI * 2;
        spawn(CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius);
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

    function worldPoint(view, px, py) {
        return [(px - view.ox) / view.scale, (py - view.oy) / view.scale];
    }

    function publish() {
        document.getElementById("mass-out").textContent = mass().toFixed(1);
        document.getElementById("stat-count").textContent = String(planets.length);
        var planet = planets[selected];
        document.getElementById("stat-speed").textContent = planet ? Math.hypot(planet.vx, planet.vy).toFixed(4) : "—";
        document.getElementById("stat-radius").textContent = planet ? Math.hypot(planet.x - CX, planet.y - CY).toFixed(3) : "—";
        var drift = document.getElementById("stat-energy");
        if (drift) {
            if (!planet || (drag && drag.planet === planet) || !Number.isFinite(planet.e0) || planet.e0 === 0) {
                drift.textContent = "—";
            } else {
                var relative = (specificEnergy(planet, mass()) - planet.e0) / Math.abs(planet.e0);
                drift.textContent = Math.abs(relative) < 5e-16 ? "0" : relative.toExponential(2);
            }
        }
        document.getElementById("stat-status").textContent = userPaused ? "Paused" : "Running";
        if (planets.length !== saidCount && window.StemLab.say) {
            saidCount = planets.length;
            window.StemLab.say(planets.length
                ? planets.length + (planets.length === 1 ? " world is" : " worlds are") + " falling around the star. They miss it because they are moving sideways. That miss is an orbit."
                : "The sky is empty. Click to add a world, or press Show me.");
        }
        var now = window.performance.now();
        if (now - lastLive > 700) {
            lastLive = now;
            var live = document.getElementById("live");
            if (live) {
                live.textContent = planets.length + " planets. Star mass " + Math.round(mass()) + ".";
            }
        }
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.refreshNotebook) {
            window.StemLab.refreshNotebook();
        }
    }

    function draw() {
        var view = camera();
        var ctx = view.ctx;
        ctx.fillStyle = "#06101a";
        ctx.fillRect(0, 0, view.width, view.height);
        stars.forEach(function (star) {
            var at = screen(view, star.x, star.y);
            ctx.fillStyle = "rgba(232, 241, 248, 0.75)";
            ctx.beginPath();
            ctx.arc(at[0], at[1], star.r, 0, Math.PI * 2);
            ctx.fill();
        });
        var center = screen(view, CX, CY);
        var glow = ctx.createRadialGradient(center[0], center[1], 0, center[0], center[1], 46 * view.scale);
        glow.addColorStop(0, "#fff6d8");
        glow.addColorStop(0.45, "#ffd27a");
        glow.addColorStop(1, "rgba(255, 210, 122, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(center[0], center[1], 46 * view.scale, 0, Math.PI * 2);
        ctx.fill();

        if (drag && drag.moved) {
            var radius = Math.hypot(drag.planet.x - CX, drag.planet.y - CY);
            var allowed = radius >= 70 && radius <= 430;
            ctx.beginPath();
            ctx.arc(center[0], center[1], radius * view.scale, 0, Math.PI * 2);
            ctx.setLineDash([5, 6]);
            ctx.strokeStyle = allowed ? "rgba(142, 224, 184, 0.75)" : "rgba(255, 123, 147, 0.75)";
            ctx.stroke();
            ctx.setLineDash([]);
        }

        planets.forEach(function (planet, index) {
            if (planet.trail.length > 1) {
                ctx.beginPath();
                planet.trail.forEach(function (sample, sampleIndex) {
                    var at = screen(view, sample.x, sample.y);
                    if (sampleIndex === 0) {
                        ctx.moveTo(at[0], at[1]);
                    } else {
                        ctx.lineTo(at[0], at[1]);
                    }
                });
                ctx.strokeStyle = "hsla(" + planet.hue + ", 80%, 70%, 0.8)";
                ctx.stroke();
            }
            var body = screen(view, planet.x, planet.y);
            ctx.fillStyle = "hsl(" + planet.hue + ", 75%, 62%)";
            ctx.beginPath();
            ctx.arc(body[0], body[1], (index === selected ? 8 : 6) * view.scale, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    function step(dt) {
        var starMass = mass();
        var next = [];
        planets.forEach(function (planet) {
            if (drag && planet === drag.planet) {
                next.push(planet);
                return;
            }
            var first = accel(planet, starMass);
            if (first.swallow || first.r > 760) {
                return;
            }
            var x = planet.x + planet.vx * dt + 0.5 * first.ax * dt * dt;
            var y = planet.y + planet.vy * dt + 0.5 * first.ay * dt * dt;
            var moved = { x: x, y: y, vx: planet.vx, vy: planet.vy, trail: planet.trail, hue: planet.hue, e0: planet.e0 };
            var second = accel(moved, starMass);
            moved.vx += 0.5 * (first.ax + second.ax) * dt;
            moved.vy += 0.5 * (first.ay + second.ay) * dt;
            moved.trail = planet.trail.concat([{ x: x, y: y }]).slice(-80);
            if (!second.swallow && second.r <= 760) {
                next.push(moved);
            }
        });
        planets = next;
        if (drag) {
            selected = planets.indexOf(drag.planet);
        } else if (selected >= planets.length) {
            selected = planets.length - 1;
        }
    }

    function tick(dt) {
        if (!userPaused) {
            bank += Math.min(dt, 0.05);
            var n = 0;
            while (bank >= STEP && n < 48) {
                step(STEP);
                bank -= STEP;
                n += 1;
            }
        }
        publish();
        draw();
    }

    window.StemLab.registerLab({
        id: "orbital",
        boot: function () {
            canvas = document.getElementById("stage");
            massInput = document.getElementById("star-mass");
            userPaused = window.StemLab.reducedMotion();
            loop = window.StemLab.animate(tick);
            var toggle = document.getElementById("toggle-motion");
            function syncToggle() {
                toggle.textContent = userPaused ? "Play" : "Pause";
                toggle.setAttribute("aria-pressed", userPaused ? "true" : "false");
            }
            massInput.addEventListener("input", function () {
                rebaseline();
                publish();
                draw();
            });
            document.getElementById("add-planet").addEventListener("click", randomPlanet);
            document.getElementById("clear-planets").addEventListener("click", function () {
                planets = [];
                selected = -1;
                drag = null;
                publish();
                draw();
            });
            function removeSelected() {
                if (drag) {
                    return;
                }
                if (selected >= 0) {
                    planets.splice(selected, 1);
                    selected = planets.length - 1;
                    publish();
                    draw();
                }
            }
            document.getElementById("remove-planet").addEventListener("click", removeSelected);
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
            function hitPlanet(point) {
                var hit = -1;
                planets.forEach(function (planet, index) {
                    if (Math.hypot(planet.x - point[0], planet.y - point[1]) < 18) {
                        hit = index;
                    }
                });
                return hit;
            }
            function releaseDrag(cancel) {
                if (!drag) {
                    return;
                }
                var moved = drag.moved;
                var placed = false;
                if (!cancel && moved) {
                    placed = placeOnCircle(drag.planet);
                }
                if (!placed && moved) {
                    drag.planet.x = drag.origin.x;
                    drag.planet.y = drag.origin.y;
                    drag.planet.vx = drag.origin.vx;
                    drag.planet.vy = drag.origin.vy;
                }
                var radius = Math.hypot(drag.planet.x - CX, drag.planet.y - CY);
                drag = null;
                publish();
                draw();
                if (!window.StemLab.note || !moved) {
                    return;
                }
                if (placed) {
                    window.StemLab.note("Orbit placed", "Radius " + radius.toFixed(3) + ". Speed reset to a circle at that distance.", {
                        count: planets.length,
                        radius: radius,
                        drift: 0
                    });
                } else if (!cancel) {
                    window.StemLab.note("Returned", "That spot is outside the bench, so the planet went back.");
                }
            }
            canvas.addEventListener("pointerdown", function (event) {
                if (event.button !== 0) {
                    return;
                }
                var view = camera();
                var bounds = canvas.getBoundingClientRect();
                var point = worldPoint(view, event.clientX - bounds.left, event.clientY - bounds.top);
                var hit = hitPlanet(point);
                if (hit >= 0) {
                    selected = hit;
                    drag = {
                        planet: planets[hit],
                        moved: false,
                        origin: {
                            x: planets[hit].x,
                            y: planets[hit].y,
                            vx: planets[hit].vx,
                            vy: planets[hit].vy
                        }
                    };
                    canvas.setPointerCapture(event.pointerId);
                    publish();
                    draw();
                    return;
                }
                spawn(point[0], point[1]);
                draw();
            });
            canvas.addEventListener("pointermove", function (event) {
                if (!drag) {
                    return;
                }
                var bounds = canvas.getBoundingClientRect();
                var point = worldPoint(camera(), event.clientX - bounds.left, event.clientY - bounds.top);
                drag.moved = true;
                drag.planet.x = point[0];
                drag.planet.y = point[1];
                drag.planet.vx = 0;
                drag.planet.vy = 0;
                drag.planet.trail = [];
                publish();
                draw();
            });
            canvas.addEventListener("pointerup", function () { releaseDrag(false); });
            canvas.addEventListener("pointercancel", function () { releaseDrag(true); });
            window.StemLab.bindKeys({
                " ": function () { toggle.click(); },
                a: randomPlanet,
                Delete: removeSelected,
                Backspace: removeSelected
            });
            document.addEventListener("visibilitychange", function () {
                if (document.hidden) {
                    loop.stop();
                } else if (!userPaused) {
                    loop.start();
                }
            });
            function showMe() {
                planets = [];
                selected = -1;
                drag = null;
                var radii = [110, 160, 210, 270, 340];
                radii.forEach(function (radius, index) {
                    var angle = index * 1.15;
                    spawn(CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius);
                });
                if (userPaused) {
                    draw();
                }
                window.StemLab.say("Five worlds, each moving sideways fast enough to miss the star. A space station stays up the same way.", true);
                window.StemLab.remember("orbital-ballet", "Five worlds", "Five circular orbits, each missing the star because of sideways speed.");
                window.StemLab.note("Five worlds", "Circular orbits at five distances. Energy is measured from the moment each one is placed.", {
                    count: planets.length,
                    drift: 0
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
            return {
                starMass: mass(),
                planets: planets.map(function (planet) {
                    return {
                        x: Number(planet.x.toFixed(6)),
                        y: Number(planet.y.toFixed(6)),
                        vx: Number(planet.vx.toFixed(6)),
                        vy: Number(planet.vy.toFixed(6))
                    };
                })
            };
        },
        getMeta: function () {
            return { planetCount: planets.length };
        },
        applyParams: function (params) {
            massInput.value = String(params.starMass || 280);
            planets = (params.planets || []).slice(0, 8).map(function (planet, index) {
                return {
                    x: Number.isFinite(Number(planet.x)) ? Number(planet.x) : CX,
                    y: Number.isFinite(Number(planet.y)) ? Number(planet.y) : CY,
                    vx: Number.isFinite(Number(planet.vx)) ? Number(planet.vx) : 0,
                    vy: Number.isFinite(Number(planet.vy)) ? Number(planet.vy) : 0,
                    trail: [],
                    hue: (index * 47) % 360,
                    e0: 0
                };
            });
            rebaseline();
            selected = planets.length ? 0 : -1;
            publish();
            draw();
        }
    });
}());
