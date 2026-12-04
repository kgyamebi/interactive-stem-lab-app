(function () {
    "use strict";

    var G = 14000;
    var WORLD_W = 1000;
    var WORLD_H = 640;
    var CX = 500;
    var CY = 320;
    var canvas = null;
    var massInput = null;
    var loop = null;
    var planets = [];
    var selected = -1;
    var userPaused = false;
    var hue = 168;
    var lastLive = 0;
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
            window.StemLab.toast("The bench holds 8 planets.");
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
        planets.push({
            x: x,
            y: y,
            vx: (-dy / r) * speed,
            vy: (dx / r) * speed,
            trail: [],
            hue: hue
        });
        selected = planets.length - 1;
        publish();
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
        document.getElementById("mass-out").textContent = String(Math.round(mass()));
        document.getElementById("stat-count").textContent = String(planets.length);
        var planet = planets[selected];
        document.getElementById("stat-speed").textContent = planet ? Math.hypot(planet.vx, planet.vy).toFixed(1) : "—";
        document.getElementById("stat-radius").textContent = planet ? Math.hypot(planet.x - CX, planet.y - CY).toFixed(0) : "—";
        document.getElementById("stat-status").textContent = userPaused ? "Paused" : "Running";
        var now = window.performance.now();
        if (now - lastLive > 700) {
            lastLive = now;
            var live = document.getElementById("live");
            if (live) {
                live.textContent = planets.length + " planets. Star mass " + Math.round(mass()) + ".";
            }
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
            var first = accel(planet, starMass);
            if (first.swallow || first.r > 760) {
                return;
            }
            var x = planet.x + planet.vx * dt + 0.5 * first.ax * dt * dt;
            var y = planet.y + planet.vy * dt + 0.5 * first.ay * dt * dt;
            var moved = { x: x, y: y, vx: planet.vx, vy: planet.vy, trail: planet.trail, hue: planet.hue };
            var second = accel(moved, starMass);
            moved.vx += 0.5 * (first.ax + second.ax) * dt;
            moved.vy += 0.5 * (first.ay + second.ay) * dt;
            moved.trail = planet.trail.concat([{ x: x, y: y }]).slice(-80);
            if (!second.swallow && second.r <= 760) {
                next.push(moved);
            }
        });
        if (selected >= next.length) {
            selected = next.length - 1;
        }
        planets = next;
    }

    function tick(dt) {
        if (!userPaused) {
            var acc = dt;
            while (acc > 0) {
                var slice = Math.min(1 / 120, acc);
                step(slice);
                acc -= slice;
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
                publish();
                draw();
            });
            document.getElementById("add-planet").addEventListener("click", randomPlanet);
            document.getElementById("clear-planets").addEventListener("click", function () {
                planets = [];
                selected = -1;
                publish();
                draw();
            });
            document.getElementById("remove-planet").addEventListener("click", function () {
                if (selected >= 0) {
                    planets.splice(selected, 1);
                    selected = planets.length - 1;
                    publish();
                    draw();
                }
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
            canvas.addEventListener("click", function (event) {
                var view = camera();
                var point = worldPoint(view, event.offsetX, event.offsetY);
                var hit = -1;
                planets.forEach(function (planet, index) {
                    if (Math.hypot(planet.x - point[0], planet.y - point[1]) < 16) {
                        hit = index;
                    }
                });
                if (hit >= 0) {
                    selected = hit;
                    publish();
                    draw();
                    return;
                }
                spawn(point[0], point[1]);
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
            return {
                starMass: mass(),
                planets: planets.map(function (planet) {
                    return {
                        x: Number(planet.x.toFixed(2)),
                        y: Number(planet.y.toFixed(2)),
                        vx: Number(planet.vx.toFixed(2)),
                        vy: Number(planet.vy.toFixed(2))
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
                    x: Number(planet.x) || CX,
                    y: Number(planet.y) || CY,
                    vx: Number(planet.vx) || 0,
                    vy: Number(planet.vy) || 0,
                    trail: [],
                    hue: (index * 47) % 360
                };
            });
            selected = planets.length ? 0 : -1;
            publish();
            draw();
        }
    });
}());
