(function () {
    "use strict";

    var KEY = "stem_lab_seen";
    var NOTES_KEY = "stem_lab_notes";
    var MISSION_KEY = "stem_lab_missions";
    var OUTBOX = "stem_lab_outbox";
    var WEEK = {
        1: { lab: "projectile", door: "course", line: "Week 1. Seal the idea, then land between 90 and 100 metres." },
        2: { lab: "projectile", door: "course", line: "Week 2. Predict the distance, then land between 100 and 110 metres." },
        3: { lab: "slope", door: "course", line: "Week 3. Land between 40 and 50 metres along the slope." },
        4: { lab: "slope", door: "course", line: "Week 4. Bring the gap between the slope and the flat landing to between −8 and −4 metres." },
        5: { lab: "bounce", door: "course", line: "Week 5. Bring the next apex between 1.5 and 2.5 metres." },
        6: { lab: "bounce", door: "course", line: "Week 6. Bring the second apex between 0.4 and 0.6 metres." },
        7: { lab: "energy", door: "course", line: "Week 7. Set the total between 20 and 30 joules." },
        8: { lab: "energy", door: "course", line: "Week 8. Put the apex between 8 and 10 metres." },
        9: { lab: "spring", door: "course", line: "Week 9. Put the period between 2.0 and 2.5 seconds." },
        10: { lab: "spring", door: "course", line: "Week 10. Store between 3 and 5 joules. The period is not the mark." },
        11: { lab: "collision", door: "course", line: "Week 11. Send the second mass off between 3.5 and 4.5 metres per second." },
        12: { lab: "collision", door: "course", line: "Week 12. Put the shared speed between 1.2 and 1.6 metres per second." }
    };
    var STANDARDS = {
        1: { lab: "projectile", metric: "distance", min: 90, max: 100, unit: "m", control: "velocity", delta: 1, lever: "metres per second of speed", prompt: "At the same speed, 35° and 55° …", options: [{ id: "same", text: "land the same distance" }, { id: "steeper", text: "55° lands farther" }, { id: "shallower", text: "35° lands farther" }] },
        2: { lab: "projectile", metric: "distance", min: 100, max: 110, unit: "m", control: "velocity", delta: 1, lever: "metres per second of speed", prompt: "Past 45°, a steeper aim …", options: [{ id: "past", text: "lands shorter" }, { id: "always", text: "always lands farther" }] },
        3: { lab: "slope", metric: "range", min: 40, max: 50, unit: "m", control: "incline", delta: 1, lever: "degrees of incline", prompt: "The flat-ground range and the slope landing …", options: [{ id: "different", text: "are different lengths" }, { id: "same", text: "are the same length" }] },
        4: { lab: "slope", metric: "gap", min: -8, max: -4, unit: "m", control: "incline", delta: 1, lever: "degrees of incline", prompt: "The number this week marks is …", options: [{ id: "gap", text: "the slope landing minus the flat landing" }, { id: "landing", text: "the slope landing itself" }] },
        5: { lab: "bounce", metric: "next_height", min: 1.5, max: 2.5, unit: "m", control: "restitution", delta: 0.05, lever: "of restitution", prompt: "The next apex falls with …", options: [{ id: "square", text: "the square of the restitution" }, { id: "plain", text: "the restitution itself" }] },
        6: { lab: "bounce", metric: "second_height", min: 0.4, max: 0.6, unit: "m", control: "restitution", delta: -0.05, lever: "of restitution", prompt: "Half the restitution gives …", options: [{ id: "quarter", text: "a quarter of the height, because the square applies again" }, { id: "half", text: "half the height" }] },
        7: { lab: "energy", metric: "total", min: 20, max: 30, unit: "J", control: "speed", delta: 1, lever: "metres per second of speed", prompt: "Raising the toss …", options: [{ id: "stays", text: "moves energy between the two parts, and the total stays the one you set" }, { id: "creates", text: "creates energy" }] },
        8: { lab: "energy", metric: "apex", min: 8, max: 10, unit: "m", control: "speed", delta: 1, lever: "metres per second of speed", prompt: "At the apex …", options: [{ id: "weight", text: "the vertical speed is zero and the weight is still there" }, { id: "weightless", text: "the ball is weightless" }] },
        9: { lab: "spring", metric: "period", min: 2, max: 2.5, unit: "s", control: "mass", delta: 0.5, lever: "kilograms of mass", prompt: "A heavier mass …", options: [{ id: "slower", text: "swings more slowly" }, { id: "faster", text: "swings faster" }] },
        10: { lab: "spring", metric: "stored", min: 3, max: 5, unit: "J", control: "amplitude", delta: 0.1, lever: "metres of pull", prompt: "A wider pull …", options: [{ id: "alone", text: "stores more energy and leaves the period alone" }, { id: "slower", text: "makes a slower swing" }] },
        11: { lab: "collision", metric: "v2", min: 3.5, max: 4.5, unit: "m/s", control: "m2", delta: -0.5, lever: "kilograms on the second mass", prompt: "When the masses match and the restitution is 1 …", options: [{ id: "swap", text: "the speeds swap and the momentum stays" }, { id: "stop", text: "both masses stop" }] },
        12: { lab: "collision", metric: "v2", min: 1.2, max: 1.6, unit: "m/s", control: "restitution", delta: -0.1, lever: "of restitution", prompt: "When they stick …", options: [{ id: "keeps", text: "momentum stays and the relative speed is lost" }, { id: "destroys", text: "momentum is destroyed" }] }
    };
    var saidAt = 0;
    var StemLab = window.StemLab = window.StemLab || {};

    StemLab.span = function (metres) {
        var pitch = 105;
        var n = metres / pitch;
        if (metres < 2) {
            return "shorter than a person is tall";
        }
        if (metres < 15) {
            return "about the length of a bus";
        }
        if (n < 0.6) {
            return "shorter than a football pitch";
        }
        if (n < 1.4) {
            return "about one football pitch";
        }
        return "about " + n.toFixed(1) + " football pitches";
    };

    StemLab.moment = function (seconds) {
        if (seconds < 0.4) {
            return "a blink";
        }
        if (seconds < 1.2) {
            return "about one heartbeat";
        }
        if (seconds < 4) {
            return "a single breath";
        }
        if (seconds < 12) {
            return "long enough to read this sentence";
        }
        return "long enough to walk across a room";
    };

    StemLab.say = function (text, force) {
        var el = document.getElementById("plain");
        if (!el || !text || el.textContent === text) {
            return;
        }
        if (document.body.classList.contains("await-seal") && /\d+\.\d{3,}/.test(text)) {
            return;
        }
        var now = window.performance.now();
        if (!force && saidAt !== 0 && now - saidAt < 700) {
            return;
        }
        saidAt = now;
        el.textContent = text;
    };

    StemLab.applyPause = function (on) {
        var screen = document.getElementById("pause-screen");
        if (screen) {
            screen.hidden = !on;
        }
    };

    function outboxItems() {
        try {
            var list = JSON.parse(window.localStorage.getItem(OUTBOX) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (error) {
            return [];
        }
    }

    function paintOutbox() {
        var note = document.getElementById("outbox-state");
        if (!note) {
            return;
        }
        var waiting = outboxItems().length;
        note.hidden = waiting === 0;
        var bar = document.getElementById("class-bar");
        if (bar && waiting > 0) {
            bar.hidden = false;
        }
    }

    function queueHandIn(payload) {
        var list = outboxItems();
        list.push(payload);
        window.localStorage.setItem(OUTBOX, JSON.stringify(list.slice(-20)));
        paintOutbox();
    }

    function flushOutbox() {
        var list = outboxItems();
        if (!list.length || !window.navigator.onLine) {
            paintOutbox();
            return;
        }
        StemLab.api("/api/class.php", { method: "POST", json: list[0] }).then(function () {
            var rest = outboxItems();
            rest.shift();
            window.localStorage.setItem(OUTBOX, JSON.stringify(rest));
            paintOutbox();
            flushOutbox();
        }).catch(function (error) {
            if (error && error.status === 422) {
                var rest = outboxItems();
                rest.shift();
                window.localStorage.setItem(OUTBOX, JSON.stringify(rest));
                paintOutbox();
                StemLab.toast(error.message);
                return;
            }
            paintOutbox();
        });
    }

    function applyDoor(door) {
        if (door !== "play" && door !== "course") {
            return;
        }
        document.body.classList.toggle("door-play", door === "play");
        document.body.classList.toggle("door-course", door !== "play");
        var playButton = document.getElementById("door-play");
        var courseButton = document.getElementById("door-course");
        if (playButton) {
            playButton.setAttribute("aria-pressed", door === "play" ? "true" : "false");
        }
        if (courseButton) {
            courseButton.setAttribute("aria-pressed", door === "play" ? "false" : "true");
        }
        paintSeal();
    }

    function applyWeek() {
        var week = Number(new URLSearchParams(window.location.search).get("week"));
        var spec = WEEK[week];
        if (!spec || spec.lab !== labId()) {
            return;
        }
        applyDoor(spec.door);
        StemLab.say(spec.line, true);
    }

    StemLab.wantsDemo = function () {
        return new URLSearchParams(window.location.search).get("demo") === "1";
    };

    StemLab.until = function (pred, limit) {
        return new Promise(function (resolve) {
            var start = window.performance.now();
            function frame() {
                if (pred() || window.performance.now() - start > limit) {
                    resolve();
                } else {
                    window.requestAnimationFrame(frame);
                }
            }
            frame();
        });
    };

    StemLab.pause = function (ms) {
        return new Promise(function (resolve) {
            window.setTimeout(resolve, ms);
        });
    };

    function readSeen() {
        try {
            var list = JSON.parse(localStorage.getItem(KEY) || "[]");
            return Array.isArray(list) ? list : [];
        } catch (error) {
            return [];
        }
    }

    function paintSeen() {
        var list = document.getElementById("seen-log");
        if (!list) {
            return;
        }
        var items = readSeen();
        list.textContent = "";
        if (!items.length) {
            var empty = document.createElement("li");
            empty.className = "empty";
            empty.textContent = "Nothing yet. Open any laboratory and press Show me.";
            list.appendChild(empty);
            return;
        }
        items.forEach(function (item) {
            var li = document.createElement("li");
            var strong = document.createElement("strong");
            strong.textContent = item.title || "Noticed";
            li.appendChild(strong);
            var detail = document.createElement("span");
            detail.textContent = item.detail || "";
            li.appendChild(detail);
            list.appendChild(li);
        });
    }

    StemLab.remember = function (id, title, detail) {
        var list = readSeen().filter(function (item) { return item.id !== id; });
        list.unshift({ id: id, title: title, detail: detail });
        try {
            localStorage.setItem(KEY, JSON.stringify(list.slice(0, 8)));
        } catch (error) {
            return;
        }
        paintSeen();
    };

    StemLab.armShow = function (run) {
        var button = document.getElementById("show-me");
        if (button) {
            button.addEventListener("click", function () { run(); });
        }
        if (!StemLab.wantsDemo()) {
            return;
        }
        window.setTimeout(function () {
            var tour = document.querySelector(".tour");
            if (tour && !tour.hidden) {
                return;
            }
            run();
        }, 720);
    };

    StemLab.mirrorRanges = function () {
        document.querySelectorAll(".control input[type='range']").forEach(function (range) {
            var exact = document.getElementById(range.id + "-exact");
            if (!exact || document.activeElement === exact) {
                return;
            }
            exact.value = range.value;
        });
    };

    StemLab.note = function (title, detail, reading) {
        var log = document.getElementById("trial-log");
        if (log) {
            var empty = log.querySelector(".empty");
            if (empty) {
                empty.remove();
            }
            var li = document.createElement("li");
            var strong = document.createElement("strong");
            strong.textContent = title;
            var span = document.createElement("span");
            span.textContent = detail;
            li.appendChild(strong);
            li.appendChild(span);
            log.insertBefore(li, log.firstChild);
            while (log.children.length > 6) {
                log.removeChild(log.lastChild);
            }
        }
        storeNote(title, detail);
        if (reading && typeof reading === "object") {
            grade(reading);
        }
        if (StemLab.refreshNotebook) {
            StemLab.refreshNotebook(true);
        }
    };

    StemLab.observe = function (reading) {
        if (reading && typeof reading === "object") {
            grade(reading);
        }
        if (StemLab.refreshNotebook) {
            StemLab.refreshNotebook();
        }
    };

    var pin = null;
    var lastReading = null;

    function labId() {
        return document.body.dataset.lab || "";
    }

    function weekNumber() {
        var week = Number(new URLSearchParams(window.location.search).get("week"));
        return week >= 1 && week <= 12 ? week : 0;
    }

    function weekSpec() {
        var spec = STANDARDS[weekNumber()];
        if (!spec || spec.lab !== labId()) {
            return null;
        }
        return spec;
    }

    function sealStoreKey() {
        var week = weekNumber();
        return labId() + (week ? ":" + String(week) : "");
    }

    function round6(value) {
        return Number(value.toFixed(6));
    }

    function benchControls(bump) {
        var controls = {
            angle: controlValue("angle", 55),
            velocity: controlValue("velocity", 28),
            gravity: controlValue("gravity", 9.80665),
            incline: controlValue("incline", 15),
            height: controlValue("height", 8),
            restitution: controlValue("restitution", labId() === "bounce" ? 0.8 : 1),
            mass: controlValue("mass", 1),
            speed: controlValue("speed", 8),
            stiffness: controlValue("stiffness", 20),
            amplitude: controlValue("amplitude", 0.4),
            m1: controlValue("m1", 1),
            u1: controlValue("u1", 4),
            m2: controlValue("m2", 2),
            u2: controlValue("u2", 0)
        };
        if (bump && controls[bump.control] !== undefined) {
            controls[bump.control] += bump.delta;
        }
        return controls;
    }

    function valueForMetric(metric, bump) {
        var c = benchControls(bump);
        if (metric === "distance") {
            return round6(throwClosed(c.angle, c.velocity, c.gravity).distance);
        }
        if (metric === "range" || metric === "gap") {
            var slope = slopeClosed(c.angle, c.velocity, c.incline, c.gravity);
            var range = round6(slope.range);
            var flat = round6(slope.flat);
            return metric === "gap" ? round6(range - flat) : range;
        }
        if (metric === "next_height" || metric === "second_height") {
            var next = round6(c.restitution * c.restitution * c.height);
            return metric === "second_height" ? round6(c.restitution * c.restitution * next) : next;
        }
        if (metric === "total") {
            return round6(0.5 * c.mass * c.speed * c.speed + c.mass * c.gravity * c.height);
        }
        if (metric === "apex") {
            return c.gravity > 0 ? round6(c.height + (c.speed * c.speed) / (2 * c.gravity)) : round6(c.height);
        }
        if (metric === "period") {
            return c.mass > 0 && c.stiffness > 0 ? round6(2 * Math.PI * Math.sqrt(c.mass / c.stiffness)) : NaN;
        }
        if (metric === "stored") {
            return round6(0.5 * c.stiffness * c.amplitude * c.amplitude);
        }
        if (metric === "v2") {
            var mass = c.m1 + c.m2;
            if (!(mass > 0)) {
                return NaN;
            }
            var approach = c.u1 - c.u2;
            return round6((c.m1 * c.u1 + c.m2 * c.u2 + c.m1 * c.restitution * approach) / mass);
        }
        return NaN;
    }

    function activeMetric() {
        var bar = document.getElementById("class-bar");
        if (bar && bar._job && bar._job.metric) {
            return bar._job.metric;
        }
        var spec = weekSpec();
        return spec ? spec.metric : "";
    }

    function activeBand() {
        var bar = document.getElementById("class-bar");
        if (bar && bar._job && (bar._job.min !== null && bar._job.min !== undefined || bar._job.max !== null && bar._job.max !== undefined)) {
            return { min: bar._job.min, max: bar._job.max, unit: bar._job.unit || "" };
        }
        var spec = weekSpec();
        return spec ? { min: spec.min, max: spec.max, unit: spec.unit } : null;
    }

    function chosenIdea() {
        var pressed = document.querySelector("#idea-options [aria-pressed='true']");
        return pressed ? pressed.getAttribute("data-idea") || "" : "";
    }

    function signed(value) {
        var text = trim(value);
        return value >= 0 ? "+" + text : text;
    }

    function trim(value) {
        if (!Number.isFinite(value)) {
            return "—";
        }
        return value.toFixed(6);
    }

    function gap(next, now) {
        if (!Number.isFinite(next) || !Number.isFinite(now)) {
            return NaN;
        }
        return Number(next.toFixed(6)) - Number(now.toFixed(6));
    }

    function currentSeal() {
        try {
            var all = JSON.parse(window.sessionStorage.getItem("stem_lab_seal") || "{}");
            var row = all[sealStoreKey()];
            if (!row || !Number.isFinite(Number(row.prediction))) {
                return null;
            }
            return { prediction: Number(row.prediction), at: row.at || "", idea: row.idea || "", ideaGrade: row.ideaGrade || "" };
        } catch (error) {
            return null;
        }
    }

    function writeSeal(value, idea, ideaGrade) {
        var all = {};
        try {
            all = JSON.parse(window.sessionStorage.getItem("stem_lab_seal") || "{}");
        } catch (error) {
            all = {};
        }
        var key = sealStoreKey();
        var prior = all[key] || {};
        all[key] = {
            prediction: value,
            at: prior.at || new Date().toISOString(),
            idea: idea || prior.idea || "",
            ideaGrade: ideaGrade || prior.ideaGrade || ""
        };
        window.sessionStorage.setItem("stem_lab_seal", JSON.stringify(all));
    }

    function awaitingSeal() {
        return !!labId() && document.body.classList.contains("door-course") && !currentSeal();
    }

    function specUnit() {
        return FIELDS[labId()] ? FIELDS[labId()].unit : "";
    }

    function diagnosisLine(actual, min, max, unit, lever, perStep) {
        if (min === null && max === null) {
            return "";
        }
        var below = min !== null && min !== undefined && actual < Number(min);
        var above = max !== null && max !== undefined && actual > Number(max);
        if (!below && !above) {
            return "Inside the band.";
        }
        var gapAmount = below ? Number(min) - actual : actual - Number(max);
        var gapText = gapAmount.toFixed(6);
        var place = below ? "Short" : "Over";
        var suffix = unit ? " " + unit : "";
        if (!Number.isFinite(perStep) || Math.abs(perStep) < 1e-9) {
            return place + " by " + gapText + suffix + ". This step does not move the result.";
        }
        var steps = (gapAmount / Math.abs(perStep)).toFixed(1);
        var way = (below && perStep > 0) || (above && perStep < 0) ? "more" : "less";
        return place + " by " + gapText + suffix + ". About " + steps + " " + way + " " + lever + " reaches the band, if nothing else changes.";
    }

    function paintDiagnosis(actual, unit) {
        var el = document.getElementById("diagnosis");
        if (!el) {
            return;
        }
        if (awaitingSeal()) {
            el.textContent = "";
            return;
        }
        var band = activeBand();
        var metric = activeMetric();
        if (!band || !metric || !Number.isFinite(actual)) {
            el.textContent = "";
            return;
        }
        var spec = weekSpec();
        var lever = spec ? spec.lever : "on the control";
        var perStep = spec ? gap(valueForMetric(metric, { control: spec.control, delta: spec.delta }), valueForMetric(metric)) : NaN;
        el.textContent = diagnosisLine(actual, band.min, band.max, band.unit || unit, lever, perStep);
    }

    function dragLanding(angle, velocity, gravity) {
        var radians = angle * Math.PI / 180;
        var vx = velocity * Math.cos(radians);
        var vy = velocity * Math.sin(radians);
        var x = 0;
        var y = 0;
        var drag = 0.08;
        var dt = 0.0005;
        var step;
        for (step = 0; step < 40000; step += 1) {
            vx += (-drag * vx) * dt;
            vy += (-gravity - drag * vy) * dt;
            x += vx * dt;
            y += vy * dt;
            if (step > 20 && y <= 0) {
                break;
            }
        }
        return round6(Math.max(0, x));
    }

    function paintLimit() {
        var el = document.getElementById("model-limit");
        if (!el) {
            return;
        }
        var assume = el.getAttribute("data-assume") || "";
        var full = el.getAttribute("data-full") || "";
        el.textContent = awaitingSeal() && assume !== "" ? assume : (full || assume);
    }

    function paintBreak() {
        var el = document.getElementById("model-break");
        if (!el) {
            return;
        }
        if (awaitingSeal()) {
            el.textContent = el.getAttribute("data-plain") || "";
            return;
        }
        var sentence = breakSentence();
        if (sentence) {
            el.textContent = sentence;
        }
    }

    function breakSentence() {
        var id = labId();
        var c = benchControls();
        if (id === "projectile") {
            var tie = throwClosed(35, c.velocity, c.gravity).distance;
            var steep = throwClosed(55, c.velocity, c.gravity).distance;
            var dragShallow = dragLanding(35, c.velocity, c.gravity);
            var dragSteep = dragLanding(55, c.velocity, c.gravity);
            var vacuum = Math.abs(tie - steep) < 1e-6 ? "the same distance, " + trim(tie) + " m" : trim(tie) + " m and " + trim(steep) + " m";
            return "In vacuum, 35° and 55° land " + vacuum + ". With linear drag of 0.08 per second they land " + trim(dragShallow) + " m and " + trim(dragSteep) + " m. The steeper one is shorter once drag is on. The mark stays the vacuum closed form.";
        }
        if (id === "slope") {
            var slope = slopeClosed(c.angle, c.velocity, c.incline, c.gravity);
            return "Along the slope, " + trim(slope.range) + " m. The flat landing is " + trim(slope.flat) + " m. The gap is " + trim(slope.range - slope.flat) + " m. The mark uses the quantity this week names, and it does not include drag.";
        }
        if (id === "bounce") {
            var proportional = c.restitution * c.height;
            var squared = c.restitution * c.restitution * c.height;
            var second = c.restitution * c.restitution * squared;
            return "e times the drop is " + trim(proportional) + " m. e² times the drop is " + trim(squared) + " m, and the second apex is " + trim(second) + " m. The mark uses the square.";
        }
        if (id === "energy") {
            var total = 0.5 * c.mass * c.speed * c.speed + c.mass * c.gravity * c.height;
            var apex = c.gravity > 0 ? c.height + (c.speed * c.speed) / (2 * c.gravity) : c.height;
            var lost = c.gravity > 0 ? c.height + 0.8 * (c.speed * c.speed) / (2 * c.gravity) : c.height;
            return "The frictionless total is " + trim(total) + " J and the apex is " + trim(apex) + " m. If a fifth of the kinetic energy is lost on the way up, the apex is " + trim(lost) + " m. The weight is still there at the top. The mark keeps the frictionless model.";
        }
        if (id === "spring") {
            if (!(c.mass > 0) || !(c.stiffness > 0)) {
                return "";
            }
            var period = 2 * Math.PI * Math.sqrt(c.mass / c.stiffness);
            var energy = 0.5 * c.stiffness * c.amplitude * c.amplitude;
            var wider = 0.5 * c.stiffness * (c.amplitude * 2) * (c.amplitude * 2);
            return "The period is " + trim(period) + " s at this pull and " + trim(period) + " s at twice the pull. The energy goes from " + trim(energy) + " J to " + trim(wider) + " J. A heavier mass swings more slowly. The mark follows this week's band.";
        }
        if (id === "collision") {
            var mass = c.m1 + c.m2;
            if (!(mass > 0)) {
                return "";
            }
            var approach = c.u1 - c.u2;
            var v1 = (c.m1 * c.u1 + c.m2 * c.u2 - c.m2 * c.restitution * approach) / mass;
            var v2 = (c.m1 * c.u1 + c.m2 * c.u2 + c.m1 * c.restitution * approach) / mass;
            var before = 0.5 * c.m1 * c.u1 * c.u1 + 0.5 * c.m2 * c.u2 * c.u2;
            var after = 0.5 * c.m1 * v1 * v1 + 0.5 * c.m2 * v2 * v2;
            var stuck1 = (c.m1 * c.u1 + c.m2 * c.u2) / mass;
            var stuckEnergy = 0.5 * c.m1 * stuck1 * stuck1 + 0.5 * c.m2 * stuck1 * stuck1;
            var momentum = c.m1 * c.u1 + c.m2 * c.u2;
            return "Kinetic energy before is " + trim(before) + " J and after is " + trim(after) + " J. If they stick, it is " + trim(stuckEnergy) + " J, and the momentum is still " + trim(momentum) + ". The mark is the second speed.";
        }
        if (id === "gas") {
            var temperature = controlValue("temperature", 300);
            if (!(temperature > 0)) {
                return "";
            }
            var mean = 165 * Math.sqrt(temperature / 300);
            var doubled = 165 * (temperature * 2) / 300;
            var rooted = 165 * Math.sqrt((temperature * 2) / 300);
            return "Twice this temperature would make the mean " + trim(doubled) + " if it scaled with temperature. The square-root theory gives " + trim(rooted) + ", against " + trim(mean) + " now. Wall impulse is not a pressure in pascals.";
        }
        return "";
    }

    function paintSeal() {
        var waiting = awaitingSeal();
        document.body.classList.toggle("await-seal", waiting);
        if (waiting) {
            holdMarks();
        } else {
            releaseMarks();
        }
        var sealed = currentSeal();
        var input = document.getElementById("predict");
        var button = document.getElementById("seal-prediction");
        var readouts = document.querySelector(".readouts");
        if (readouts) {
            readouts.setAttribute("aria-hidden", waiting ? "true" : "false");
        }
        if (input) {
            input.readOnly = !!sealed;
            if (sealed) {
                input.value = String(sealed.prediction);
            }
        }
        if (button) {
            button.disabled = !!sealed;
            button.textContent = sealed ? StemLab.t("sealedWord", "Sealed") : StemLab.t("seal", "Seal prediction");
        }
        if (typeof paintLedger === "function") {
            paintLedger();
        }
        if (!waiting && typeof paintSense === "function") {
            paintSense();
        }
        paintBreak();
        paintLimit();
        mountIdeas();
        var live = document.getElementById("live");
        if (waiting && live && /\d+\.\d{3,}/.test(live.textContent)) {
            live.textContent = "";
        }
        if (!waiting && currentSeal()) {
            var figureId = { projectile: "stat-range", slope: "stat-range", bounce: "stat-next", energy: "stat-total", spring: "stat-period", collision: "stat-v2", gas: "stat-theory", orbital: "stat-radius", sort: "stat-compare", search: "stat-steps" };
            var specNow = FIELDS[labId()];
            var measured = figureId[labId()] ? parseReading(figureId[labId()]) : NaN;
            if (specNow && Number.isFinite(measured)) {
                var revealed = {};
                revealed[specNow.predictKey] = measured;
                grade(revealed);
            }
        }
    }

    function commitSeal() {
        if (currentSeal()) {
            return;
        }
        var input = document.getElementById("predict");
        var value = input ? Number(input.value) : NaN;
        if (!Number.isFinite(value)) {
            StemLab.toast("Write a prediction, then seal it.");
            return;
        }
        var specIdea = weekSpec();
        var idea = chosenIdea();
        if (specIdea && specIdea.options && !idea) {
            StemLab.toast("Choose the idea, then seal the number.");
            return;
        }
        writeSeal(value, idea);
        paintSeal();
        var revealed = lastReading;
        if (!revealed) {
            var figureId = { projectile: "stat-range", slope: "stat-range", bounce: "stat-next", energy: "stat-total", spring: "stat-period", collision: "stat-v2", gas: "stat-theory", orbital: "stat-radius", sort: "stat-compare", search: "stat-steps" };
            var specNow = FIELDS[labId()];
            var measured = figureId[labId()] ? parseReading(figureId[labId()]) : NaN;
            if (specNow && Number.isFinite(measured)) {
                revealed = {};
                revealed[specNow.predictKey] = measured;
            }
        }
        if (revealed) {
            grade(revealed);
        }
        var bar = document.getElementById("class-bar");
        if (!bar || !bar.dataset.assignment || document.body.dataset.auth !== "1") {
            StemLab.toast("Prediction sealed.");
            return;
        }
        StemLab.api("/api/class.php", {
            method: "POST",
            json: { action: "seal", assignment_id: Number(bar.dataset.assignment), prediction: value, idea: idea || null }
        }).then(function (data) {
            if (data && data.idea_grade) {
                writeSeal(currentSeal() ? currentSeal().prediction : value, idea, data.idea_grade);
            }
            if (data && data.kept && Number.isFinite(Number(data.prediction)) && Number(data.prediction) !== value) {
                writeSeal(Number(data.prediction), idea, data.idea_grade || "");
                paintSeal();
                StemLab.toast("The sealed prediction from the class stands.");
                return;
            }
            StemLab.toast(data && data.idea_grade === "miss" ? "Sealed. The idea is the common miss." : data && data.idea_grade === "match" ? "Sealed. The idea matches the question." : "Prediction sealed for the class.");
        }).catch(function () {
            StemLab.toast("Prediction sealed on this browser.");
        });
    }

    function readJson(key) {
        try {
            var parsed = JSON.parse(localStorage.getItem(key) || "{}");
            return parsed && typeof parsed === "object" ? parsed : {};
        } catch (error) {
            return {};
        }
    }

    function writeJson(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            return;
        }
    }

    function storeNote(title, detail) {
        var id = labId();
        if (!id) {
            return;
        }
        var all = readJson(NOTES_KEY);
        var list = Array.isArray(all[id]) ? all[id] : [];
        list.unshift({ title: title, detail: detail, at: new Date().toISOString() });
        all[id] = list.slice(0, 12);
        writeJson(NOTES_KEY, all);
    }

    function restoreNotes() {
        var log = document.getElementById("trial-log");
        var id = labId();
        if (!log || !id) {
            return;
        }
        var list = readJson(NOTES_KEY)[id];
        if (!Array.isArray(list) || !list.length) {
            return;
        }
        log.textContent = "";
        list.slice(0, 6).forEach(function (item) {
            var li = document.createElement("li");
            var strong = document.createElement("strong");
            strong.textContent = item.title || "Trial";
            var span = document.createElement("span");
            span.textContent = item.detail || "";
            li.appendChild(strong);
            li.appendChild(span);
            log.appendChild(li);
        });
    }

    function throwClosed(angle, velocity, gravity) {
        var radians = angle * Math.PI / 180;
        var vx = velocity * Math.cos(radians);
        var vy = velocity * Math.sin(radians);
        var time = gravity > 0 ? (2 * vy) / gravity : 0;
        var height = gravity > 0 ? (vy * vy) / (2 * gravity) : 0;
        return { time: time, height: height, distance: vx * time };
    }

    function senseProjectile() {
        var angle = Number(document.getElementById("angle").value);
        var velocity = Number(document.getElementById("velocity").value);
        var gravity = Number(document.getElementById("gravity").value);
        if (!(gravity > 0) || !Number.isFinite(angle) || !Number.isFinite(velocity)) {
            return "";
        }
        var now = throwClosed(angle, velocity, gravity);
        var aimed = throwClosed(angle + 1, velocity, gravity);
        var faster = throwClosed(angle, velocity + 1, gravity);
        var heavier = throwClosed(angle, velocity, gravity + 0.1);
        return "The landing is " + trim(now.distance) + " m. One more degree moves it " + signed(gap(aimed.distance, now.distance)) + " m. One more metre per second moves it " + signed(gap(faster.distance, now.distance)) + " m. Another 0.1 m/s² of gravity moves it " + signed(gap(heavier.distance, now.distance)) + " m.";
    }

    function senseOrbital() {
        var mass = Number(document.getElementById("star-mass").value);
        var radiusText = document.getElementById("stat-radius") ? document.getElementById("stat-radius").textContent : "";
        var radius = Number(radiusText);
        var constant = 14000;
        if (!Number.isFinite(mass)) {
            return "";
        }
        if (!Number.isFinite(radius) || radius < 1) {
            var sample = Math.sqrt(constant * mass / 200);
            return "No world is selected. At a distance of 200, in this bench’s units, a circular orbit moves at " + trim(sample) + ". Farther out is slower, because speed follows 1/√r.";
        }
        var speed = Math.sqrt(constant * mass / radius);
        var farther = Math.sqrt(constant * mass / (radius + 1));
        return "A circular orbit at this distance moves at " + trim(speed) + ". One unit farther out changes that speed by " + signed(gap(farther, speed)) + ". Doubling the distance divides the speed by √2, " + Math.SQRT2.toFixed(6) + ".";
    }

    function senseGas() {
        var temperature = Number(document.getElementById("temperature").value);
        if (!(temperature > 0)) {
            return "";
        }
        var mean = 165 * Math.sqrt(temperature / 300);
        var hotter = 165 * Math.sqrt((temperature + 1) / 300);
        return "The theory mean is " + trim(mean) + ". One more kelvin changes it by " + signed(gap(hotter, mean)) + ". Doubling the heat multiplies the mean by √2, " + Math.SQRT2.toFixed(6) + ", not by two.";
    }

    function senseSort() {
        var count = Number(document.getElementById("size").value) || 0;
        var algorithm = document.getElementById("algorithm") ? document.getElementById("algorithm").value : "quick";
        if (count < 2) {
            return "";
        }
        var nlog = Math.round(count * Math.log2(count));
        var square = count * count;
        var name = algorithm === "bubble" ? "Bubble" : (algorithm === "insertion" ? "Insertion" : "Quick");
        return count + " bars. " + name + " sort is on the bench. Quick sort usually stays near n log₂ n, about " + nlog + " comparisons. Bubble and insertion can touch n², " + square + ".";
    }

    function senseSearch() {
        var count = Number(document.getElementById("size").value) || 0;
        var algorithm = document.getElementById("algorithm") ? document.getElementById("algorithm").value : "binary";
        if (count < 2) {
            return "";
        }
        var ceiling = Math.ceil(Math.log2(count + 1));
        if (algorithm === "binary") {
            return count + " cells. Binary search never needs more than " + ceiling + " checks. Each check throws away half of what remains.";
        }
        return count + " cells. Linear search may read every one of them. Binary search on this row would finish in at most " + ceiling + " checks.";
    }

    function controlValue(id, fallback) {
        var el = document.getElementById(id);
        var value = el ? Number(el.value) : fallback;
        return Number.isFinite(value) ? value : fallback;
    }

    function slopeClosed(angle, velocity, incline, gravity) {
        var theta = angle * Math.PI / 180;
        var alpha = incline * Math.PI / 180;
        var vx = velocity * Math.cos(theta);
        var vy = velocity * Math.sin(theta);
        var lift = vy - vx * Math.tan(alpha);
        var time = gravity > 0 && lift > 0 ? (2 * lift) / gravity : 0;
        var cosine = Math.cos(alpha);
        var range = Math.abs(cosine) > 1e-9 ? Math.max(0, (vx * time) / cosine) : 0;
        var flatTime = gravity > 0 && vy > 0 ? (2 * vy) / gravity : 0;
        return { range: range, flat: Math.max(0, vx * flatTime) };
    }

    function senseSlope() {
        var angle = controlValue("angle", 45);
        var velocity = controlValue("velocity", 28);
        var incline = controlValue("incline", 15);
        var gravity = controlValue("gravity", 9.80665);
        var now = slopeClosed(angle, velocity, incline, gravity);
        var nudged = slopeClosed(angle, velocity, incline + 1, gravity);
        var aim = slopeClosed(angle + 1, velocity, incline, gravity);
        if (now.range <= 1e-9) {
            return "This launch does not clear the slope, so the range is 0. The same throw on flat ground would land " + trim(now.flat) + " m.";
        }
        return "Along the slope, " + trim(now.range) + " m. The same throw on flat ground lands " + trim(now.flat) + " m. One more degree of incline moves the slope landing " + signed(gap(nudged.range, now.range)) + " m. One more degree of aim moves it " + signed(gap(aim.range, now.range)) + " m.";
    }

    function senseBounce() {
        var height = controlValue("height", 8);
        var restitution = controlValue("restitution", 0.8);
        var gravity = controlValue("gravity", 9.80665);
        var next = restitution * restitution * height;
        var second = restitution * restitution * next;
        var raised = Math.min(1, restitution + 0.1);
        var raisedNext = raised * raised * height;
        var fall = gravity > 0 && height > 0 ? Math.sqrt((2 * height) / gravity) : 0;
        return "The next apex is " + trim(next) + " m, then " + trim(second) + " m. Raising the restitution by 0.1, without passing 1, changes the next apex by " + signed(gap(raisedNext, next)) + " m. The drop reaches the floor in " + trim(fall) + " s.";
    }

    function senseEnergy() {
        var mass = controlValue("mass", 1);
        var speed = controlValue("speed", 8);
        var height = controlValue("height", 2);
        var gravity = controlValue("gravity", 9.80665);
        var total = 0.5 * mass * speed * speed + mass * gravity * height;
        var faster = 0.5 * mass * (speed + 1) * (speed + 1) + mass * gravity * height;
        var higher = 0.5 * mass * speed * speed + mass * gravity * (height + 1);
        return "The total is " + trim(total) + " J, and kinetic plus potential stays there. One more metre per second adds " + signed(gap(faster, total)) + " J. One more metre of height adds " + signed(gap(higher, total)) + " J.";
    }

    function senseSpring() {
        var mass = controlValue("mass", 1);
        var stiffness = controlValue("stiffness", 20);
        var amplitude = controlValue("amplitude", 0.4);
        if (!(mass > 0) || !(stiffness > 0)) {
            return "";
        }
        var period = 2 * Math.PI * Math.sqrt(mass / stiffness);
        var stiffer = 2 * Math.PI * Math.sqrt(mass / (stiffness + 1));
        var wider = 2 * Math.PI * Math.sqrt(mass / stiffness);
        var energy = 0.5 * stiffness * amplitude * amplitude;
        return "One swing takes " + trim(period) + " s. One more unit of stiffness changes that by " + signed(gap(stiffer, period)) + " s. A wider pull changes the period by " + signed(gap(wider, period)) + " s and stores " + trim(energy) + " J.";
    }

    function senseCollision() {
        var m1 = controlValue("m1", 1);
        var u1 = controlValue("u1", 4);
        var m2 = controlValue("m2", 2);
        var u2 = controlValue("u2", 0);
        var restitution = controlValue("restitution", 1);
        var mass = m1 + m2;
        if (!(mass > 0)) {
            return "";
        }
        function after(speed) {
            var approach = speed - u2;
            return (m1 * speed + m2 * u2 + m1 * restitution * approach) / mass;
        }
        var v2 = after(u1);
        var before = m1 * u1 + m2 * u2;
        return "The second speed afterward is " + trim(v2) + " m/s. One more metre per second on the first mass changes that by " + signed(gap(after(u1 + 1), v2)) + " m/s. Momentum is " + trim(before) + " before and after.";
    }

    var FIELDS = {
        projectile: {
            question: "How many metres will it travel?",
            unit: "m",
            predictKey: "distance",
            sense: senseProjectile,
            missions: [
                { id: "pitch", title: "One pitch", detail: "Land between 100 and 110 metres.", test: function (reading) { return reading.distance >= 100 && reading.distance <= 110; } },
                { id: "moon", title: "The Moon holds it", detail: "Land a throw in Moon gravity that stays up longer than 8 seconds.", test: function (reading) { return Math.abs(reading.gravity - 1.62) < 1e-6 && reading.time > 8; } },
                { id: "close", title: "A careful guess", detail: "Predict the distance, then land within 5 percent of that guess.", test: function (reading) { return Number.isFinite(reading.predicted) && reading.distance > 0 && Math.abs(reading.distance - reading.predicted) / reading.distance <= 0.05; } }
            ]
        },
        orbital: {
            question: "What radius will the next orbit have?",
            unit: "units",
            predictKey: "radius",
            sense: senseOrbital,
            missions: [
                { id: "five", title: "Five worlds", detail: "Have five planets on the bench at once.", test: function (reading) { return reading.count >= 5; } },
                { id: "far", title: "Farther is slower", detail: "Place a circular orbit at a radius of at least 300.", test: function (reading) { return reading.radius >= 300; } },
                { id: "full", title: "A full bench", detail: "Fill all eight orbits.", test: function (reading) { return reading.count >= 8; } }
            ]
        },
        gas: {
            question: "What mean speed do you expect?",
            unit: "on this scale",
            predictKey: "mean",
            sense: senseGas,
            missions: [
                { id: "close", title: "Close to theory", detail: "Keep the sample within 3 percent of the theory mean.", test: function (reading) { return Number.isFinite(reading.error) && Math.abs(reading.error) <= 3; } },
                { id: "double", title: "Twice the heat", detail: "Set the temperature to twice the 300 K reference.", test: function (reading) { return reading.ratio >= 1.99 && reading.ratio <= 2.01; } },
                { id: "cold", title: "A cold chamber", detail: "Bring the chamber to 120 K or below.", test: function (reading) { return reading.temperature <= 120; } }
            ]
        },
        sort: {
            question: "How many comparisons will this sort take?",
            unit: "comparisons",
            predictKey: "comparisons",
            sense: senseSort,
            missions: [
                { id: "ordered", title: "In order", detail: "Finish a sort that passes the order check.", test: function (reading) { return reading.status === "Sorted"; } },
                { id: "lean", title: "A lean quick sort", detail: "Finish quick sort in at most twice n log₂ n comparisons.", test: function (reading) { return reading.algorithm === "quick" && reading.status === "Sorted" && reading.comparisons <= Math.ceil(reading.size * Math.log2(Math.max(reading.size, 2)) * 2); } },
                { id: "patient", title: "The patient way", detail: "Finish bubble or insertion sort on 12 or fewer bars.", test: function (reading) { return (reading.algorithm === "bubble" || reading.algorithm === "insertion") && reading.status === "Sorted" && reading.size <= 12; } }
            ]
        },
        search: {
            question: "How many checks will it take?",
            unit: "checks",
            predictKey: "steps",
            sense: senseSearch,
            missions: [
                { id: "found", title: "Found", detail: "Find a value that is in the row.", test: function (reading) { return reading.status === "Found"; } },
                { id: "log", title: "Logarithmic", detail: "Find it with binary search in at most log₂(n+1) checks.", test: function (reading) { return reading.algorithm === "binary" && reading.status === "Found" && reading.steps <= Math.ceil(Math.log2(reading.size + 1)); } },
                { id: "absent", title: "Proved missing", detail: "Search for a value that is not in the row.", test: function (reading) { return reading.status === "Not found"; } }
            ]
        },
        slope: {
            question: "How far along the slope will it land?",
            unit: "m",
            predictKey: "range",
            sense: senseSlope,
            missions: [
                { id: "rise", title: "Up the hill", detail: "Set the incline to at least 20 degrees and still land.", test: function (reading) { return reading.incline >= 20 && reading.range > 1; } },
                { id: "far", title: "A long slope", detail: "Land at least 80 metres along the slope.", test: function (reading) { return reading.range >= 80; } },
                { id: "close", title: "A careful guess", detail: "Predict the slope range, then land within 5 percent.", test: function (reading) { return Number.isFinite(reading.predicted) && reading.range > 0 && Math.abs(reading.range - reading.predicted) / reading.range <= 0.05; } }
            ]
        },
        bounce: {
            question: "How high is the next bounce?",
            unit: "m",
            predictKey: "next",
            sense: senseBounce,
            missions: [
                { id: "half", title: "Under half", detail: "Make the next apex less than half the drop.", test: function (reading) { return reading.next < reading.height / 2; } },
                { id: "dead", title: "No bounce", detail: "Set the restitution to 0.", test: function (reading) { return reading.restitution === 0; } },
                { id: "close", title: "A careful guess", detail: "Predict the next height, then match it within 5 percent.", test: function (reading) { return Number.isFinite(reading.predicted) && reading.next > 0 && Math.abs(reading.next - reading.predicted) / reading.next <= 0.05; } }
            ]
        },
        energy: {
            question: "What is the total energy?",
            unit: "J",
            predictKey: "total",
            sense: senseEnergy,
            missions: [
                { id: "store", title: "A hundred joules", detail: "Reach a total of at least 100 J.", test: function (reading) { return reading.total >= 100; } },
                { id: "still", title: "At rest", detail: "Set the upward speed to 0.", test: function (reading) { return reading.speed === 0; } },
                { id: "close", title: "A careful guess", detail: "Predict the total, then match it within 5 percent.", test: function (reading) { return Number.isFinite(reading.predicted) && reading.total > 0 && Math.abs(reading.total - reading.predicted) / reading.total <= 0.05; } }
            ]
        },
        spring: {
            question: "How long is one oscillation?",
            unit: "s",
            predictKey: "period",
            sense: senseSpring,
            missions: [
                { id: "quick", title: "Under a second", detail: "Bring the period under 1 second.", test: function (reading) { return reading.period < 1; } },
                { id: "wide", title: "A wide pull", detail: "Set the amplitude to at least 1 metre.", test: function (reading) { return reading.amplitude >= 1; } },
                { id: "close", title: "A careful guess", detail: "Predict the period, then match it within 5 percent.", test: function (reading) { return Number.isFinite(reading.predicted) && reading.period > 0 && Math.abs(reading.period - reading.predicted) / reading.period <= 0.05; } }
            ]
        },
        collision: {
            question: "What is the second speed after they meet?",
            unit: "m/s",
            predictKey: "v2",
            sense: senseCollision,
            missions: [
                { id: "exchange", title: "An even exchange", detail: "Equal masses, restitution 1, and the first mass stops.", test: function (reading) { return Math.abs(reading.m1 - reading.m2) < 0.001 && reading.restitution === 1 && Math.abs(reading.v1) < 0.02 && Math.abs(reading.u2) < 0.001; } },
                { id: "stick", title: "They stick", detail: "Set the restitution to 0.", test: function (reading) { return reading.restitution === 0; } },
                { id: "close", title: "A careful guess", detail: "Predict the second speed, then match it within 5 percent.", test: function (reading) { return Number.isFinite(reading.predicted) && Math.abs(reading.v2) > 0.5 && Math.abs(reading.v2 - reading.predicted) / Math.abs(reading.v2) <= 0.05; } }
            ]
        }
    };

    function paintSense() {
        var spec = FIELDS[labId()];
        var el = document.getElementById("sensitivity");
        if (!spec || !el) {
            return;
        }
        if (awaitingSeal()) {
            el.textContent = "";
            return;
        }
        el.textContent = spec.sense();
    }

    function paintMissions() {
        var list = document.getElementById("missions");
        var spec = FIELDS[labId()];
        if (!list || !spec) {
            return;
        }
        var done = readJson(MISSION_KEY);
        list.textContent = "";
        spec.missions.forEach(function (mission) {
            var li = document.createElement("li");
            var complete = !!done[labId() + ":" + mission.id];
            if (complete) {
                li.className = "is-done";
            }
            var strong = document.createElement("strong");
            strong.textContent = (complete ? "Done · " : "") + mission.title;
            var span = document.createElement("span");
            span.textContent = mission.detail;
            li.appendChild(strong);
            li.appendChild(span);
            list.appendChild(li);
        });
    }

    function paintMissionHome() {
        var el = document.getElementById("mission-count");
        if (!el) {
            return;
        }
        var count = Object.keys(readJson(MISSION_KEY)).length;
        var total = 0;
        Object.keys(FIELDS).forEach(function (key) {
            total += FIELDS[key].missions.length;
        });
        el.textContent = count
            ? count + " of " + total + " missions finished on this browser."
            : "None yet. Each laboratory holds three, and they stay on this device.";
    }

    function grade(reading) {
        var spec = FIELDS[labId()];
        if (!spec) {
            return;
        }
        lastReading = reading;
        var predictField = document.getElementById("predict");
        var rawGuess = predictField ? predictField.value.trim() : "";
        var sealed = currentSeal();
        var guess = sealed ? sealed.prediction : NaN;
        if (!sealed && rawGuess !== "") {
            var scoreOnly = document.getElementById("predict-score");
            if (scoreOnly && document.body.classList.contains("door-course")) {
                scoreOnly.textContent = "Seal the prediction before the mark opens. A number typed after the mark does not count.";
            }
        }
        var metricName = activeMetric();
        var actual = metricName ? valueForMetric(metricName) : reading[spec.predictKey];
        var unitNow = activeBand() ? activeBand().unit : spec.unit;
        if (!unitNow) {
            unitNow = spec.unit;
        }
        if (Number.isFinite(actual) && Number.isFinite(guess)) {
            reading = Object.assign({ predicted: guess }, reading);
            var score = document.getElementById("predict-score");
            if (score) {
                var diff = actual - guess;
                var percent = guess !== 0 ? (diff / Math.abs(guess)) * 100 : null;
                var ideaLine = "";
                if (sealed && sealed.ideaGrade === "match") {
                    ideaLine = " The idea matches the question.";
                } else if (sealed && sealed.ideaGrade === "miss") {
                    ideaLine = " The idea is the common miss.";
                }
                score.textContent = "Sealed " + trim(guess) + " " + unitNow + " before the mark. The bench measured " + trim(actual) + " " + unitNow + ". Difference " + signed(diff) + (percent === null ? "." : " (" + signed(percent) + "%).") + ideaLine;
            }
            paintDiagnosis(actual, unitNow);
        }
        if (pin && pin.key === spec.predictKey && Number.isFinite(actual) && Number.isFinite(pin.value)) {
            var pinEl = document.getElementById("pin-readout");
            if (pinEl) {
                pinEl.textContent = "Pinned " + trim(pin.value) + " " + spec.unit + ". This result is " + signed(actual - pin.value) + " " + spec.unit + " from that pin.";
            }
        }
        var done = readJson(MISSION_KEY);
        var changed = false;
        spec.missions.forEach(function (mission) {
            var id = labId() + ":" + mission.id;
            if (done[id]) {
                return;
            }
            if (mission.test(reading)) {
                done[id] = 1;
                changed = true;
            }
        });
        if (changed) {
            writeJson(MISSION_KEY, done);
            paintMissions();
            paintMissionHome();
            StemLab.toast("Mission complete.");
        }
    }

    var lastEntry = null;

    var heldMarks = [];

    function heldText(el) {
        for (var i = 0; i < heldMarks.length; i++) {
            if (heldMarks[i].el === el) {
                return heldMarks[i].text;
            }
        }
        return null;
    }

    function closedWord() {
        return window.StemLab && StemLab.t ? StemLab.t("closedMark", "Closed") : "Closed";
    }

    function holdNode(el) {
        if (!el || !awaitingSeal()) {
            return;
        }
        var text = el.textContent || "";
        var box = !!el.closest(".readouts");
        var placeholder = box ? closedWord() : "";
        if (el.getAttribute("data-held") === "1") {
            if (text !== placeholder) {
                el.textContent = placeholder;
            }
            return;
        }
        if (!/\d+\.\d{3,}/.test(text)) {
            return;
        }
        if (heldText(el) === null) {
            heldMarks.push({ el: el, text: text });
        }
        el.textContent = placeholder;
        if (box) {
            el.setAttribute("data-held", "1");
        }
    }

    function holdMarks() {
        if (!awaitingSeal()) {
            return;
        }
        document.querySelectorAll(".readouts dd, #live, #sensitivity, #ledger-detail, #trial-log li, #model-break, #diagnosis").forEach(holdNode);
    }

    function releaseMarks() {
        heldMarks.forEach(function (row) {
            if (row.el && row.el.isConnected && (row.el.textContent === "" || row.el.getAttribute("data-held") === "1")) {
                row.el.textContent = row.text;
                row.el.removeAttribute("data-held");
            }
        });
        heldMarks = [];
    }

    function textOf(id) {
        var el = document.getElementById(id);
        if (!el) {
            return "";
        }
        var saved = heldText(el);
        return (saved === null ? el.textContent : saved).trim();
    }

    function parseReading(id) {
        var value = parseFloat(textOf(id));
        return Number.isFinite(value) ? value : NaN;
    }

    function paramsOf() {
        var lab = StemLab.currentLab ? StemLab.currentLab() : null;
        if (!lab || typeof lab.getParams !== "function") {
            return {};
        }
        return lab.getParams() || {};
    }

    function stable(value) {
        if (Array.isArray(value)) {
            return value.map(stable);
        }
        if (value && typeof value === "object") {
            var out = {};
            Object.keys(value).sort().forEach(function (key) {
                out[key] = stable(value[key]);
            });
            return out;
        }
        return value;
    }

    function fnv1a(text) {
        var hash = 0x811c9dc5;
        var index;
        for (index = 0; index < text.length; index += 1) {
            hash ^= text.charCodeAt(index);
            hash = Math.imul(hash, 0x01000193);
        }
        return (hash >>> 0).toString(16).padStart(8, "0");
    }

    function sameMultiset(left, right) {
        if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
            return false;
        }
        var a = left.slice().sort(function (x, y) { return x - y; });
        var b = right.slice().sort(function (x, y) { return x - y; });
        var index;
        for (index = 0; index < a.length; index += 1) {
            if (a[index] !== b[index]) {
                return false;
            }
        }
        return true;
    }

    function isOrdered(list) {
        var index;
        for (index = 1; index < list.length; index += 1) {
            if (list[index] < list[index - 1]) {
                return false;
            }
        }
        return true;
    }

    function seal(entry) {
        var record = stable(entry.record);
        var json = JSON.stringify(record);
        entry.json = json;
        entry.checksum = fnv1a(json);
        return entry;
    }

    function inspectProjectile() {
        var angle = Number(document.getElementById("angle").value);
        var velocity = Number(document.getElementById("velocity").value);
        var gravity = Number(document.getElementById("gravity").value);
        var radians = angle * Math.PI / 180;
        var vx = velocity * Math.cos(radians);
        var vy = velocity * Math.sin(radians);
        var time = gravity > 0 ? (2 * vy) / gravity : 0;
        var height = gravity > 0 ? (vy * vy) / (2 * gravity) : 0;
        var distance = vx * time;
        var status = textOf("stat-status");
        var shown = {
            time_s: parseReading("stat-time"),
            height_m: parseReading("stat-height"),
            distance_m: parseReading("stat-range")
        };
        var residual = {
            time_s: shown.time_s - time,
            height_m: shown.height_m - height,
            distance_m: shown.distance_m - distance
        };
        var held = Math.abs(residual.time_s) <= 5e-7 && Math.abs(residual.height_m) <= 5e-7 && Math.abs(residual.distance_m) <= 5e-7;
        var placeholder = status === "Ready" && shown.distance_m === 0 && Math.abs(distance) > 1e-6;
        var verdict = "wait";
        var headline = "Waiting for a settled flight.";
        var detail = "Closed form of these controls: " + time.toFixed(6) + " s, " + height.toFixed(6) + " m high, " + distance.toFixed(6) + " m.";
        if (placeholder) {
            headline = "The independent check runs as soon as the flight figures are drawn.";
        } else if (status === "In flight") {
            verdict = "watch";
            headline = "In flight. The readout is the shell right now, not the closed form.";
        } else if (status === "Ready" || status === "Landed") {
            verdict = held ? "pass" : "fail";
            headline = held
                ? "The bench matches the closed form."
                : "The readout disagrees with the closed form.";
            detail += " Residual " + residual.distance_m.toExponential(2) + " m.";
        }
        return seal({
            verdict: verdict,
            headline: headline,
            detail: detail,
            assumptions: "Vacuum, flat ground, and constant gravity. No drag. t = 2 v sinθ / g, h = v² sin²θ / (2g), R = v² sin(2θ) / g. The displayed digits are that closed form rounded to six decimal places. They are not a measurement uncertainty.",
            record: {
                notebook: "stem-lab",
                edition: 1,
                lab: "projectile",
                model: "vacuum-flat-constant-g",
                verdict: verdict,
                inputs: { angle_deg: angle, velocity_m_s: velocity, gravity_m_s2: gravity },
                independent: { time_s: time, height_m: height, distance_m: distance, vx_m_s: vx, vy_m_s: vy },
                displayed: shown,
                residual: residual,
                status: status
            }
        });
    }

    function inspectOrbital() {
        var mass = Number(document.getElementById("star-mass").value);
        var radius = parseReading("stat-radius");
        var speed = parseReading("stat-speed");
        var driftText = textOf("stat-energy");
        var drift = driftText === "" || driftText === "—" ? null : Number(driftText);
        var planets = paramsOf().planets || [];
        var assumptions = "Point masses. Planets feel only the star. G = 14000 in bench units, not newtons. The step is velocity Verlet at 1/600 s. Energy residual is (E − E₀) / |E₀| since the orbit was placed or the mass last changed. Background stars are decoration.";
        if (!planets.length || !Number.isFinite(radius) || !Number.isFinite(speed)) {
            return seal({
                verdict: "wait",
                headline: "Place a world. The notebook then checks the readout against √(GM/r).",
                detail: "No selected orbit yet.",
                assumptions: assumptions,
                record: { notebook: "stem-lab", edition: 1, lab: "orbital", model: "point-mass-verlet-lab-units", verdict: "wait", inputs: { star_mass: mass, g_lab: 14000 }, planets: planets.length }
            });
        }
        var matched = false;
        planets.forEach(function (planet) {
            var radial = Math.hypot(planet.x - 500, planet.y - 320);
            var orbitalSpeed = Math.hypot(planet.vx, planet.vy);
            if (Math.abs(radial - radius) <= 0.001 && Math.abs(orbitalSpeed - speed) <= 0.0001) {
                matched = true;
            }
        });
        var circular = Math.sqrt(14000 * mass / radius);
        var relative = Math.abs(speed - circular) / circular;
        var energyHeld = drift === null || (Number.isFinite(drift) && Math.abs(drift) < 1e-3);
        var circularHeld = relative < 1e-3;
        var verdict = "fail";
        var headline = "The readout does not match the stored positions.";
        if (matched && circularHeld && energyHeld) {
            verdict = "pass";
            headline = "Readout matches the stored state, and the orbit is circular to 0.1%.";
        } else if (matched) {
            verdict = "watch";
            headline = "Readout matches the stored state. This orbit is not a fresh circle.";
        }
        var driftLabel = drift === null ? "not baselined" : drift.toExponential(2);
        return seal({
            verdict: verdict,
            headline: headline,
            detail: "√(GM/r) is " + circular.toFixed(4) + ". This world differs by " + (speed - circular).toExponential(2) + ". Energy residual " + driftLabel + ".",
            assumptions: assumptions,
            record: {
                notebook: "stem-lab",
                edition: 1,
                lab: "orbital",
                model: "point-mass-verlet-lab-units",
                verdict: verdict,
                inputs: { star_mass: mass, g_lab: 14000, star_x: 500, star_y: 320 },
                displayed: { radius: radius, speed: speed, energy_residual: drift },
                independent: { circular_speed: circular, speed_residual: speed - circular, readout_matches_state: matched },
                planets: planets
            }
        });
    }

    function inspectGas() {
        var temperature = Number(document.getElementById("temperature").value);
        var theory = 165 * Math.sqrt(temperature / 300);
        var shownTheory = parseReading("stat-theory");
        var mean = parseReading("stat-speed");
        var sem = parseReading("stat-sem");
        var seed = Number(document.getElementById("sample-seed").value);
        var count = Number(document.getElementById("particles").value);
        var assumptions = "Two-dimensional Maxwell–Boltzmann sample. Particles do not collide with each other. Each component is normal, with σ = μ / √(π/2) and μ = 165 √(T/300), in bench speed units. mulberry32(seed) draws x, y, then two Box–Muller pairs, once per particle. The standard error is the sample standard deviation of speed divided by √n. Changing temperature rescales the same draws. Wall impulse counts wall hits and is not a pressure in pascals.";
        if (!Number.isFinite(shownTheory) || !Number.isFinite(mean)) {
            return seal({
                verdict: "wait",
                headline: "Waiting for the first sample.",
                detail: "",
                assumptions: assumptions,
                record: { notebook: "stem-lab", edition: 1, lab: "gas", model: "maxwell-boltzmann-2d-seeded", verdict: "wait" }
            });
        }
        var theoryHeld = Math.abs(shownTheory - theory) <= 5e-7 || shownTheory.toFixed(6) === theory.toFixed(6);
        var z = sem > 0 ? (mean - theory) / sem : null;
        var verdict = "fail";
        var headline = "The theory readout does not match 165 √(T/300).";
        if (theoryHeld && (z === null || Math.abs(z) <= 2)) {
            verdict = "pass";
            headline = "Theory matches the formula, and the sample mean is within 2 standard errors.";
        } else if (theoryHeld) {
            verdict = "watch";
            headline = "Theory matches the formula. This sample sits further than 2 standard errors away.";
        }
        var zText = z === null ? "The standard error is not available." : "The sample is " + z.toFixed(2) + " standard errors from the theory.";
        return seal({
            verdict: verdict,
            headline: headline,
            detail: "Independent theory " + theory.toFixed(6) + ". Sample " + mean.toFixed(2) + " ± " + (Number.isFinite(sem) ? sem.toFixed(2) : "—") + ". " + zText + " Seed " + seed + " redraws this sample.",
            assumptions: assumptions,
            record: {
                notebook: "stem-lab",
                edition: 1,
                lab: "gas",
                model: "maxwell-boltzmann-2d-seeded",
                verdict: verdict,
                inputs: { temperature_K: temperature, particles: count, seed: seed, generator: "mulberry32" },
                independent: { theory_mean: theory },
                displayed: { mean: mean, theory: shownTheory, standard_error: sem, standard_scores: z },
                wall_impulse: textOf("stat-pressure"),
                ideal_ratio: textOf("stat-ratio")
            }
        });
    }

    function inspectSort() {
        var params = paramsOf();
        var status = textOf("stat-status");
        var source = params.values || [];
        var arranged = params.arranged || [];
        var assumptions = "Each bar is 4 + floor(mulberry32(seed) × 96), drawn in order. A pass means the finished row is non-decreasing and still the same multiset as the start. Comparison and swap counts are operation counts, not a timing measurement.";
        var verdict = "wait";
        var headline = "Run the sort. The notebook then checks order and that no value was lost.";
        var detail = "Seed " + params.seed + " redraws these " + source.length + " values.";
        if (status === "Check failed") {
            verdict = "fail";
            headline = "The sort finished out of order.";
        } else if (status === "Sorted") {
            var ordered = isOrdered(arranged);
            var same = sameMultiset(source, arranged);
            verdict = ordered && same ? "pass" : "fail";
            headline = ordered && same
                ? "The finished row is ordered and still the same values."
                : "The finished row failed the independent order check.";
            detail += " Comparisons " + textOf("stat-compare") + ". Swaps " + textOf("stat-swap") + ".";
        }
        return seal({
            verdict: verdict,
            headline: headline,
            detail: detail,
            assumptions: assumptions,
            record: {
                notebook: "stem-lab",
                edition: 1,
                lab: "sort",
                model: "comparison-sort-seeded",
                verdict: verdict,
                inputs: { algorithm: params.algorithm, size: params.size, seed: params.seed, generator: "mulberry32" },
                status: status,
                counts: { comparisons: parseReading("stat-compare"), swaps: parseReading("stat-swap") },
                source: source,
                arranged: arranged
            }
        });
    }

    function inspectSearch() {
        var params = paramsOf();
        var values = params.values || [];
        var target = Number(params.target);
        var present = values.indexOf(target) !== -1;
        var status = textOf("stat-status");
        var steps = parseReading("stat-steps");
        var ceiling = Math.ceil(Math.log2(values.length + 1));
        var assumptions = "The row is pool 1..3n, Fisher–Yates with mulberry32(seed), then the first n values sorted. A shuffled linear row applies Fisher–Yates again with mulberry32(seed + 1). The notebook scans that row from the left and checks the status against the scan. Binary search on a sorted row cannot need more than ceil(log₂(n+1)) checks.";
        var verdict = "wait";
        var headline = "Start the search. The notebook already knows whether the target is in the row.";
        var detail = "Independent scan: " + target + (present ? " is in the row." : " is absent.") + " Seed " + params.seed + ".";
        if (status === "Found" || status === "Not found") {
            var agrees = (status === "Found") === present;
            var withinBound = params.algorithm !== "binary" || status !== "Found" || steps <= ceiling;
            verdict = agrees && withinBound ? "pass" : "fail";
            headline = agrees && withinBound
                ? "The status agrees with an independent scan of the row."
                : "The status does not agree with an independent scan.";
            detail += " Checks " + steps + ". Binary ceiling " + ceiling + ".";
        }
        return seal({
            verdict: verdict,
            headline: headline,
            detail: detail,
            assumptions: assumptions,
            record: {
                notebook: "stem-lab",
                edition: 1,
                lab: "search",
                model: "exact-scan-seeded",
                verdict: verdict,
                inputs: { algorithm: params.algorithm, target: target, seed: params.seed, generator: "mulberry32", shuffled: !!params.shuffled },
                independent: { present: present, binary_ceiling: ceiling },
                displayed: { status: status, steps: steps },
                values: values
            }
        });
    }

    function digitsReady(id) {
        return /\d\.\d{6}/.test(textOf(id));
    }

    function inspectMechanics() {
        var id = labId();
        var params = paramsOf();
        var computed = null;
        var displayed = NaN;
        var assumptions = "";
        var headline = "";
        var detail = "";
        var mark = NaN;
        var checks = {};
        function pack(extra) {
            if (extra.record) {
                extra.record.checks = checks;
            }
            return seal(extra);
        }
        if (id === "slope") {
            var theta = Number(params.angle) * Math.PI / 180;
            var alpha = Number(params.incline) * Math.PI / 180;
            var vx = Number(params.velocity) * Math.cos(theta);
            var vy = Number(params.velocity) * Math.sin(theta);
            var lift = vy - vx * Math.tan(alpha);
            var time = Number(params.gravity) > 0 && lift > 0 ? (2 * lift) / Number(params.gravity) : 0;
            var horizontal = vx * time;
            var cosine = Math.cos(alpha);
            computed = Math.abs(cosine) > 1e-9 ? Math.max(0, horizontal / cosine) : 0;
            displayed = parseReading("stat-range");
            mark = computed;
            assumptions = "Vacuum, a straight incline, and constant gravity. The range is along the slope. The violet path is the same throw on flat ground.";
            var flatTime = Number(params.gravity) > 0 && vy > 0 ? (2 * vy) / Number(params.gravity) : 0;
            var flat = Math.max(0, vx * flatTime);
            var flatShown = parseReading("stat-flat");
            checks = {
                flat_m: Number(flat.toFixed(6)),
                shown_flat_m: Number.isFinite(flatShown) ? Number(flatShown.toFixed(6)) : null
            };
            if (digitsReady("stat-flat") && Math.abs(flatShown - flat) > 5e-6 && flatShown.toFixed(6) !== flat.toFixed(6)) {
                return pack({
                    verdict: "fail",
                    headline: "The flat comparison does not match the ordinary throw.",
                    detail: "Independent flat range " + flat.toFixed(6) + " m. The bench shows " + flatShown.toFixed(6) + " m.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "slope", model: "closed-form", verdict: "fail", inputs: params }
                });
            }
        } else if (id === "bounce") {
            computed = Number(params.restitution) * Number(params.restitution) * Number(params.height);
            displayed = parseReading("stat-next");
            mark = computed;
            var fall = Number(params.gravity) > 0 ? Math.sqrt((2 * Number(params.height)) / Number(params.gravity)) : 0;
            var fallShown = parseReading("stat-fall");
            assumptions = "No air resistance. Each apex is e squared times the one before. The fall from the drop takes sqrt(2h/g).";
            var second = computed * Number(params.restitution) * Number(params.restitution);
            var third = second * Number(params.restitution) * Number(params.restitution);
            var secondShown = parseReading("stat-second");
            var thirdShown = parseReading("stat-third");
            checks = {
                second_m: Number(second.toFixed(6)),
                third_m: Number(third.toFixed(6)),
                fall_s: Number(fall.toFixed(6))
            };
            if (digitsReady("stat-second") && digitsReady("stat-third") && (Math.abs(secondShown - second) > 5e-6 && secondShown.toFixed(6) !== second.toFixed(6) || Math.abs(thirdShown - third) > 5e-6 && thirdShown.toFixed(6) !== third.toFixed(6))) {
                return pack({
                    verdict: "fail",
                    headline: "The later apexes are not e squared times the one before.",
                    detail: "Independent second " + second.toFixed(6) + " m and third " + third.toFixed(6) + " m.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "bounce", model: "e-squared", verdict: "fail", inputs: params }
                });
            }
            if (digitsReady("stat-next") && digitsReady("stat-fall") && Math.abs(fallShown - fall) > 5e-7) {
                return pack({
                    verdict: "fail",
                    headline: "The fall time does not match the drop.",
                    detail: "Independent fall time " + fall.toFixed(6) + " s. The bench shows " + fallShown.toFixed(6) + " s.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "bounce", model: "e-squared", verdict: "fail", inputs: params }
                });
            }
        } else if (id === "energy") {
            var kinetic = 0.5 * Number(params.mass) * Number(params.speed) * Number(params.speed);
            var potential = Number(params.mass) * Number(params.gravity) * Number(params.height);
            computed = kinetic + potential;
            var apex = Number(params.gravity) > 0 ? Number(params.height) + (Number(params.speed) * Number(params.speed)) / (2 * Number(params.gravity)) : Number(params.height);
            displayed = parseReading("stat-total");
            mark = computed;
            assumptions = "No friction. Total energy is kinetic plus potential. While the mass moves, the sum of the two stays equal to that total.";
            var sumNow = parseReading("stat-now-sum");
            checks = {
                total_j: Number(computed.toFixed(6)),
                sum_now_j: Number.isFinite(sumNow) ? Number(sumNow.toFixed(6)) : null
            };
            if (digitsReady("stat-now-sum") && Math.abs(sumNow - computed) > 1e-4 && sumNow.toFixed(6) !== computed.toFixed(6)) {
                return pack({
                    verdict: "fail",
                    headline: "Kinetic plus potential drifted from the total.",
                    detail: "The sum now is " + sumNow.toFixed(6) + " J. The total is " + computed.toFixed(6) + " J.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "energy", model: "mechanical-energy", verdict: "fail", inputs: params }
                });
            }
            var apexCheck = Number(params.mass) * Number(params.gravity) * apex;
            checks.apex_check_j = Number(apexCheck.toFixed(6));
            if (digitsReady("stat-total") && Math.abs(computed - apexCheck) > 1e-4) {
                return pack({
                    verdict: "fail",
                    headline: "The total does not match the apex.",
                    detail: "Total " + computed.toFixed(6) + " J. Mass times gravity times the apex is " + apexCheck.toFixed(6) + " J.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "energy", model: "mechanical-energy", verdict: "fail", inputs: params }
                });
            }
        } else if (id === "spring") {
            computed = 2 * Math.PI * Math.sqrt(Number(params.mass) / Number(params.stiffness));
            displayed = parseReading("stat-period");
            mark = computed;
            var stored = 0.5 * Number(params.stiffness) * Number(params.amplitude) * Number(params.amplitude);
            var storedShown = parseReading("stat-energy");
            assumptions = "Ideal spring, Hooke's law, no friction. The period is 2π√(m/k). Energy stays ½kA² at every position.";
            var liveEnergy = parseReading("stat-live");
            checks = {
                energy_j: Number(stored.toFixed(6)),
                live_j: Number.isFinite(liveEnergy) ? Number(liveEnergy.toFixed(6)) : null
            };
            if (digitsReady("stat-live") && Math.abs(liveEnergy - stored) > 1e-4 && liveEnergy.toFixed(6) !== stored.toFixed(6)) {
                return pack({
                    verdict: "fail",
                    headline: "Energy changed during the swing.",
                    detail: "Energy now is " + liveEnergy.toFixed(6) + " J. The stored energy is " + stored.toFixed(6) + " J.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "spring", model: "hooke", verdict: "fail", inputs: params }
                });
            }
            if (digitsReady("stat-period") && digitsReady("stat-energy") && Math.abs(storedShown - stored) > 5e-6) {
                return pack({
                    verdict: "fail",
                    headline: "The stored energy does not match ½kA².",
                    detail: "Independent energy " + stored.toFixed(6) + " J. The bench shows " + storedShown.toFixed(6) + " J.",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "spring", model: "hooke", verdict: "fail", inputs: params }
                });
            }
        } else if (id === "collision") {
            var mass = Number(params.m1) + Number(params.m2);
            var approach = Number(params.u1) - Number(params.u2);
            computed = (Number(params.m1) * Number(params.u1) + Number(params.m2) * Number(params.u2) + Number(params.m1) * Number(params.restitution) * approach) / mass;
            var v1 = (Number(params.m1) * Number(params.u1) + Number(params.m2) * Number(params.u2) - Number(params.m2) * Number(params.restitution) * approach) / mass;
            var before = Number(params.m1) * Number(params.u1) + Number(params.m2) * Number(params.u2);
            var after = Number(params.m1) * v1 + Number(params.m2) * computed;
            displayed = parseReading("stat-v2");
            mark = computed;
            assumptions = "One dimension, no friction. Momentum after is the same number as momentum before. Restitution sets how the relative speed returns.";
            var afterShown = parseReading("stat-after");
            checks = {
                momentum_before: Number(before.toFixed(6)),
                momentum_after: Number(after.toFixed(6)),
                shown_after: Number.isFinite(afterShown) ? Number(afterShown.toFixed(6)) : null
            };
            if (digitsReady("stat-after") && Math.abs(afterShown - before) > 5e-6 && afterShown.toFixed(6) !== before.toFixed(6)) {
                return pack({
                    verdict: "fail",
                    headline: "The momentum after does not match the momentum before.",
                    detail: "Before " + before.toFixed(6) + ". Shown after " + afterShown.toFixed(6) + ".",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "collision", model: "one-dimension", verdict: "fail", inputs: params }
                });
            }
            if (digitsReady("stat-v2") && Math.abs(before - after) > 1e-6) {
                return pack({
                    verdict: "fail",
                    headline: "Momentum is not conserved.",
                    detail: "Before " + before.toFixed(6) + ". After " + after.toFixed(6) + ".",
                    assumptions: assumptions,
                    mark: mark,
                    record: { notebook: "stem-lab", edition: 1, lab: "collision", model: "one-dimension", verdict: "fail", inputs: params }
                });
            }
        } else {
            return null;
        }
        if (!digitsReady(id === "slope" ? "stat-range" : id === "bounce" ? "stat-next" : id === "energy" ? "stat-total" : id === "spring" ? "stat-period" : "stat-v2")) {
            headline = "Waiting for the first reading.";
            detail = "The independent check runs as soon as the bench prints six decimals.";
            return pack({
                verdict: "wait",
                headline: headline,
                detail: detail,
                assumptions: assumptions,
                mark: mark,
                record: { notebook: "stem-lab", edition: 1, lab: id, model: "closed-form", verdict: "wait", inputs: params }
            });
        }
        var ok = Math.abs(displayed - computed) <= 5e-7 || displayed.toFixed(6) === computed.toFixed(6);
        var entry = pack({
            verdict: ok ? "pass" : "fail",
            headline: ok ? "The bench matches the formula." : "The bench and the formula disagree.",
            detail: "Independent " + computed.toFixed(6) + ". Shown " + displayed.toFixed(6) + ". Residual " + (displayed - computed).toExponential(2) + ".",
            assumptions: assumptions,
            record: {
                notebook: "stem-lab",
                edition: 1,
                lab: id,
                model: "closed-form",
                verdict: ok ? "pass" : "fail",
                inputs: params,
                independent: computed,
                displayed: displayed
            }
        });
        entry.mark = mark;
        return entry;
    }

    function inspect() {
        var id = labId();
        if (id === "slope" || id === "bounce" || id === "energy" || id === "spring" || id === "collision") {
            return inspectMechanics();
        }
        if (id === "projectile") {
            return inspectProjectile();
        }
        if (id === "orbital") {
            return inspectOrbital();
        }
        if (id === "gas") {
            return inspectGas();
        }
        if (id === "sort") {
            return inspectSort();
        }
        if (id === "search") {
            return inspectSearch();
        }
        return null;
    }

    function paintLedger() {
        var entry = inspect();
        if (!entry) {
            return;
        }
        lastEntry = entry;
        var verdict = document.getElementById("ledger-verdict");
        var detail = document.getElementById("ledger-detail");
        var assumptions = document.getElementById("ledger-assume");
        var markLine = document.getElementById("bench-mark");
        var shown = {
            projectile: "stat-range",
            slope: "stat-range",
            bounce: "stat-next",
            energy: "stat-total",
            spring: "stat-period",
            collision: "stat-v2",
            gas: "stat-theory",
            orbital: "stat-radius",
            sort: "stat-compare",
            search: "stat-steps"
        };
        var figure = textOf(shown[labId()] || "");
        if (awaitingSeal()) {
            if (markLine) {
                markLine.textContent = "Seal a prediction to open the mark.";
                markLine.className = "bench-mark is-wait";
            }
            if (detail) {
                detail.textContent = "The figures stay closed until that prediction is sealed.";
            }
            var hiddenSense = document.getElementById("sensitivity");
            if (hiddenSense) {
                hiddenSense.textContent = "";
            }
            return;
        }
        var markText = entry.verdict === "pass"
            ? "Checked. " + (figure || "The bench") + " matches."
            : entry.verdict === "fail"
                ? "Checked. " + (figure || "The bench") + " disagrees with the formula."
                : entry.verdict === "watch"
                    ? "In progress. The check waits until this run settles."
                    : "The check starts with the first reading.";
        if (verdict && detail && verdict.textContent === entry.headline && detail.textContent === entry.detail && verdict.className === "ledger-verdict is-" + entry.verdict && markLine && markLine.textContent === markText) {
            return;
        }
        if (verdict) {
            verdict.textContent = entry.headline;
            verdict.className = "ledger-verdict is-" + entry.verdict;
        }
        if (detail) {
            detail.textContent = entry.detail;
        }
        if (assumptions) {
            assumptions.textContent = entry.assumptions;
        }
        if (markLine) {
            markLine.textContent = markText;
            markLine.className = "bench-mark is-" + entry.verdict;
        }
    }

    StemLab.refreshNotebook = function () {
        paintLedger();
    };

    function buildReport() {
        var entry = inspect() || lastEntry;
        var title = document.querySelector("h1");
        var lines = [
            "Interactive STEM Lab",
            "Notebook entry",
            title ? title.textContent.trim() : "Laboratory",
            new Date().toISOString(),
            ""
        ];
        if (entry) {
            lines.push("Verdict: " + entry.verdict.toUpperCase());
            lines.push(entry.headline);
            lines.push(entry.detail);
            var sense = document.getElementById("sensitivity");
            if (sense && sense.textContent.trim()) {
                lines.push("");
                lines.push("One step");
                lines.push(sense.textContent.trim());
            }
            lines.push("");
            lines.push("Assumptions");
            lines.push(entry.assumptions);
            lines.push("");
            var sealedReport = currentSeal();
            if (sealedReport) {
                lines.push("Sealed prediction");
                lines.push(trim(sealedReport.prediction) + (specUnit() ? " " + specUnit() : "") + " at " + sealedReport.at);
                var sealedActual = lastReading && FIELDS[labId()] ? lastReading[FIELDS[labId()].predictKey] : NaN;
                if (Number.isFinite(sealedActual)) {
                    lines.push("Result " + trim(sealedActual));
                    lines.push("Residual " + signed(sealedActual - sealedReport.prediction));
                }
                var diagnosis = document.getElementById("diagnosis");
                if (diagnosis && diagnosis.textContent.trim()) {
                    lines.push(diagnosis.textContent.trim());
                }
                lines.push("");
            }
            var verify = verifyHref();
            if (verify) {
                lines.push("Verify");
                lines.push(verify);
                lines.push("");
            }
            lines.push("Checksum");
            lines.push("fnv1a-32 " + entry.checksum);
            lines.push("FNV-1a 32-bit over the JSON object below. Keys are sorted at every level.");
            lines.push("");
            lines.push("Record");
            lines.push(entry.json);
            lines.push("");
        }
        var notes = readJson(NOTES_KEY)[labId()];
        if (Array.isArray(notes) && notes.length) {
            lines.push("Trials");
            notes.forEach(function (item) {
                lines.push((item.at || "") + " " + (item.title || "Trial") + " — " + (item.detail || ""));
            });
        }
        return lines.join("\n");
    }

    function downloadReport() {
        var text = buildReport();
        var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = "stem-lab-" + (labId() || "bench") + "-notebook.txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        StemLab.toast("Notebook downloaded.");
    }

    function verifyHref() {
        var closed = { projectile: "stat-range", slope: "stat-range", bounce: "stat-next", energy: "stat-total", spring: "stat-period", collision: "stat-v2", gas: "stat-theory" };
        if (!closed[labId()]) {
            return "";
        }
        var lab = StemLab.currentLab ? StemLab.currentLab() : null;
        var params = lab && lab.getParams ? lab.getParams() : {};
        var keys = ["angle", "velocity", "gravity", "incline", "height", "restitution", "mass", "speed", "stiffness", "amplitude", "m1", "u1", "m2", "u2", "e", "temperature"];
        var query = ["lab=" + encodeURIComponent(labId())];
        keys.forEach(function (key) {
            if (params[key] !== undefined && params[key] !== null && params[key] !== "") {
                query.push(key + "=" + encodeURIComponent(String(params[key])));
            }
        });
        var reading = parseReading(closed[labId()]);
        if (Number.isFinite(reading)) {
            query.push("shown=" + encodeURIComponent(reading.toFixed(6)));
        }
        return window.location.origin + "/verify.php?" + query.join("&");
    }

    function downloadCard() {
        var canvas = document.createElement("canvas");
        canvas.width = 1200;
        canvas.height = 675;
        var ctx = canvas.getContext("2d");
        if (!ctx) {
            return;
        }
        ctx.fillStyle = "#070709";
        ctx.fillRect(0, 0, 1200, 675);
        ctx.fillStyle = "#8fb4c8";
        ctx.fillRect(0, 0, 12, 675);
        var entry = inspect() || lastEntry;
        var title = document.querySelector("h1");
        ctx.fillStyle = "#f4f1ea";
        ctx.font = "500 28px \"Instrument Sans\", sans-serif";
        ctx.fillText("Interactive STEM Lab", 64, 78);
        ctx.font = "400 54px \"Instrument Serif\", serif";
        ctx.fillText(title ? title.textContent.trim() : "Laboratory", 64, 156);
        var tone = "#f4f1ea";
        if (entry && entry.verdict === "pass") {
            tone = "#b7f0d0";
        } else if (entry && entry.verdict === "fail") {
            tone = "#ffb3c0";
        }
        var primary = {
            projectile: "stat-range",
            slope: "stat-range",
            bounce: "stat-next",
            energy: "stat-total",
            spring: "stat-period",
            collision: "stat-v2",
            gas: "stat-theory",
            orbital: "stat-radius",
            sort: "stat-compare",
            search: "stat-steps"
        };
        var figure = textOf(primary[labId()] || "");
        ctx.fillStyle = tone;
        ctx.font = "500 64px \"IBM Plex Mono\", monospace";
        if (figure) {
            ctx.fillText(figure, 64, 250);
        }
        var beside = {
            projectile: [["Time", "stat-time"], ["Height", "stat-height"]],
            slope: [["Flat ground", "stat-flat"], ["Slope minus flat", "stat-gap"]],
            bounce: [["Second apex", "stat-second"], ["Third apex", "stat-third"]],
            energy: [["Sum now", "stat-now-sum"]],
            spring: [["Energy now", "stat-live"]],
            collision: [["Momentum after", "stat-after"]]
        };
        var companions = beside[labId()] || [];
        ctx.font = "500 64px \"IBM Plex Mono\", monospace";
        var figureWidth = figure ? ctx.measureText(figure).width : 0;
        var companionFloor = 64 + figureWidth + 28;
        companions.forEach(function (pair, index) {
            var value = textOf(pair[1]);
            if (!value) {
                return;
            }
            var label = pair[0] + "  " + value;
            var size = 22;
            var room = 1160 - Math.max(760, companionFloor);
            ctx.font = "500 " + size + "px \"IBM Plex Mono\", monospace";
            while (size > 14 && ctx.measureText(label).width > room) {
                size -= 1;
                ctx.font = "500 " + size + "px \"IBM Plex Mono\", monospace";
            }
            var width = ctx.measureText(label).width;
            var x = 1160 - width;
            if (x < companionFloor) {
                x = companionFloor;
            }
            ctx.fillStyle = tone;
            ctx.fillText(label, x, 196 + index * 32);
        });
        ctx.font = "500 32px \"Instrument Sans\", sans-serif";
        var cursor = figure ? 320 : 250;
        var words = String(entry ? entry.headline : "Open a laboratory").split(/\s+/);
        var line = "";
        words.forEach(function (word) {
            var trial = line ? line + " " + word : word;
            if (ctx.measureText(trial).width > 620) {
                ctx.fillText(line, 64, cursor);
                cursor += 42;
                line = word;
            } else {
                line = trial;
            }
        });
        if (line) {
            ctx.fillText(line, 64, cursor);
            cursor += 48;
        }
        ctx.fillStyle = "#a1a1aa";
        ctx.font = "400 24px \"Instrument Sans\", sans-serif";
        var detail = String(entry ? entry.detail : "");
        var detailLine = "";
        detail.split(/\s+/).forEach(function (word) {
            if (!word) {
                return;
            }
            var trial = detailLine ? detailLine + " " + word : word;
            if (ctx.measureText(trial).width > 640) {
                ctx.fillText(detailLine, 64, cursor);
                cursor += 34;
                detailLine = word;
            } else {
                detailLine = trial;
            }
        });
        if (detailLine) {
            ctx.fillText(detailLine, 64, cursor);
        }
        if (labId() === "projectile" || labId() === "slope") {
            var params = paramsOf();
            var angle = Number(params.angle) || 0;
            var velocity = Number(params.velocity) || 0;
            var gravity = Number(params.gravity) || 9.80665;
            var theta = angle * Math.PI / 180;
            var vx = velocity * Math.cos(theta);
            var vy = velocity * Math.sin(theta);
            var flatTime = gravity > 0 && vy > 0 ? (2 * vy) / gravity : 0;
            var incline = Number(params.incline) || 0;
            var alpha = incline * Math.PI / 180;
            var lift = vy - vx * Math.tan(alpha);
            var slopeTime = gravity > 0 && lift > 0 ? (2 * lift) / gravity : 0;
            var longest = labId() === "slope" ? Math.max(flatTime, slopeTime) : flatTime;
            var low = 0;
            var high = 1;
            var probe;
            for (probe = 0; probe <= 40; probe += 1) {
                var tp = longest * (probe / 40);
                var yp = vy * tp - 0.5 * gravity * tp * tp;
                high = Math.max(high, yp);
                low = Math.min(low, yp);
            }
            if (labId() === "slope") {
                var landY = vx * slopeTime * Math.tan(alpha);
                high = Math.max(high, landY);
                low = Math.min(low, landY);
            }
            var spanX = Math.max(vx * longest, 1);
            var spanY = Math.max(high - low, 1);
            function screenPoint(x, y) {
                return [760 + (x / spanX) * 360, 640 - ((y - low) / spanY) * 220];
            }
            function plot(time, color, dash) {
                if (!(time > 0)) {
                    return;
                }
                ctx.strokeStyle = color;
                ctx.lineWidth = 4;
                ctx.setLineDash(dash);
                ctx.beginPath();
                var step;
                for (step = 0; step <= 40; step += 1) {
                    var t = time * (step / 40);
                    var point = screenPoint(vx * t, vy * t - 0.5 * gravity * t * t);
                    if (step === 0) {
                        ctx.moveTo(point[0], point[1]);
                    } else {
                        ctx.lineTo(point[0], point[1]);
                    }
                }
                ctx.stroke();
            }
            if (labId() === "slope") {
                plot(flatTime, "#c8b8ff", [6, 6]);
                plot(slopeTime, "#ffd27a", []);
                var ground = screenPoint(0, 0);
                var landing = screenPoint(vx * slopeTime, vx * slopeTime * Math.tan(alpha));
                ctx.strokeStyle = "#8ee0b8";
                ctx.lineWidth = 2;
                ctx.setLineDash([]);
                ctx.beginPath();
                ctx.moveTo(ground[0], ground[1]);
                ctx.lineTo(landing[0], landing[1]);
                ctx.stroke();
            } else {
                plot(flatTime, "#ffd27a", []);
            }
            ctx.setLineDash([]);
        }
        var verify = verifyHref();
        if (verify) {
            ctx.fillStyle = "#a1a1aa";
            var size = 16;
            ctx.font = "400 " + size + "px \"IBM Plex Mono\", monospace";
            while (size > 11 && ctx.measureText(verify).width > 1080) {
                size -= 1;
                ctx.font = "400 " + size + "px \"IBM Plex Mono\", monospace";
            }
            ctx.fillText(verify, 64, 628);
        }
        if (entry && entry.checksum) {
            ctx.fillStyle = "#a1a1aa";
            ctx.font = "400 18px \"IBM Plex Mono\", monospace";
            ctx.fillText("fnv1a-32 " + entry.checksum, 64, 656);
        }
        canvas.toBlob(function (blob) {
            if (!blob) {
                return;
            }
            var url = URL.createObjectURL(blob);
            var link = document.createElement("a");
            link.href = url;
            link.download = "stem-lab-" + (labId() || "card") + ".png";
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
            StemLab.toast("Card downloaded.");
        }, "image/png");
    }

    function mountClassBar() {
        var bar = document.getElementById("class-bar");
        var button = document.getElementById("hand-in");
        var task = document.getElementById("class-task");
        if (!bar || !button || document.body.dataset.auth !== "1" || !labId()) {
            return;
        }
        button.disabled = true;
        function paintTask(assignment, outcome) {
            if (!outcome) {
                bar._job = assignment;
            }
            bar.hidden = false;
            button.disabled = false;
            bar.dataset.assignment = String(assignment.id);
            if (assignment.code) {
                bar.dataset.code = assignment.code;
            }
            if (!task) {
                return;
            }
            task.textContent = "";
            var band = "";
            if (assignment.min !== null && assignment.min !== undefined || assignment.max !== null && assignment.max !== undefined) {
                band = " Band " + (assignment.min === null || assignment.min === undefined ? "…" : assignment.min) + " to " + (assignment.max === null || assignment.max === undefined ? "…" : assignment.max) + " " + (assignment.unit || "") + ".";
            }
            var sentence = document.createElement("span");
            sentence.textContent = assignment.title + (assignment.brief ? ". " + assignment.brief : "") + band;
            task.appendChild(sentence);
            var note = document.createElement("span");
            if (outcome) {
                note.textContent = " Result " + Number(outcome.result).toFixed(6) + " " + (assignment.unit || "") + ". " + (outcome.verdict === "pass" ? "Inside the band." : outcome.verdict === "watch" ? "Outside the band." : "Recorded.");
            } else if (assignment.prior) {
                note.textContent = " Last result " + Number(assignment.prior.result).toFixed(6) + " " + (assignment.unit || "") + ".";
            }
            if (note.textContent) {
                task.appendChild(note);
            }
            if (assignment.max_attempts) {
                var attempts = document.createElement("span");
                attempts.textContent = " Attempts " + (assignment.attempts_used || 0) + " of " + assignment.max_attempts + (assignment.revision_open ? ", and one revision is open." : ".");
                task.appendChild(attempts);
            }
            if (assignment.code) {
                var link = document.createElement("a");
                link.href = "/room.php?code=" + encodeURIComponent(assignment.code);
                link.textContent = " Open the board";
                task.appendChild(link);
            }
            applyDoor(assignment.door);
            if (assignment.sealed_prediction !== null && assignment.sealed_prediction !== undefined && Number.isFinite(Number(assignment.sealed_prediction))) {
                writeSeal(Number(assignment.sealed_prediction), "", assignment.idea_grade || "");
            }
            paintSeal();
            StemLab.applyPause(!!assignment.paused);
            if (assignment.seed) {
                var seedInput = document.querySelector("[name='seed']");
                if (seedInput) {
                    seedInput.value = String(assignment.seed);
                    seedInput.dispatchEvent(new Event("change", { bubbles: true }));
                }
            }
        }
        var weekQuery = weekNumber();
        StemLab.api("/api/class.php?lab=" + encodeURIComponent(labId()) + (weekQuery ? "&week=" + weekQuery : "")).then(function (data) {
            if (!data.assignment) {
                return;
            }
            paintTask(data.assignment, null);
        }).catch(function () {
            return null;
        });
        button.addEventListener("click", function () {
            if (!bar.dataset.assignment) {
                return;
            }
            button.disabled = true;
            var lab = StemLab.currentLab ? StemLab.currentLab() : null;
            var predict = document.getElementById("predict");
            var sealedGuess = currentSeal();
            var guess = sealedGuess ? sealedGuess.prediction : null;
            var params = lab && lab.getParams ? lab.getParams() : {};
            var entry = inspect();
            var client = entry && Number.isFinite(entry.mark) ? entry.mark : null;
            var metricName = bar._job && bar._job.metric ? bar._job.metric : activeMetric();
            var metricValue = metricName ? valueForMetric(metricName) : NaN;
            if (Number.isFinite(metricValue)) {
                client = metricValue;
            }
            if (client === null) {
                var readout = { orbital: "stat-radius", sort: "stat-compare", search: "stat-steps" };
                if (readout[labId()]) {
                    client = parseReading(readout[labId()]);
                }
            }
            var sealedIdea = currentSeal();
            var payload = {
                action: "submit",
                assignment_id: Number(bar.dataset.assignment),
                prediction: Number.isFinite(guess) ? guess : null,
                seed: params.seed || null,
                params: params,
                idea: sealedIdea && sealedIdea.idea ? sealedIdea.idea : (chosenIdea() || null),
                client_result: Number.isFinite(client) ? client : null
            };
            StemLab.api("/api/class.php", {
                method: "POST",
                json: payload
            }).then(function (data) {
                button.disabled = false;
                if (bar._job) {
                    bar._job.attempts_used = data.attempt || bar._job.attempts_used;
                    bar._job.revision_open = false;
                }
                paintTask(bar._job || { id: bar.dataset.assignment, title: "Handed in", brief: "", unit: "", code: bar.dataset.code || "", min: null, max: null }, data);
                var kept = data.kept === false ? " The earlier residual still stands." : "";
                StemLab.toast((data.verdict === "pass" ? "Handed in. Inside the band." : data.verdict === "watch" ? "Handed in. Outside the band." : "Handed in.") + kept);
            }).catch(function (error) {
                button.disabled = false;
                if (!error.status) {
                    queueHandIn(payload);
                    StemLab.toast("Saved locally — syncing when online.");
                    return;
                }
                StemLab.toast(error.message);
            });
        });
        function watchPause() {
            if (!bar.dataset.code) {
                return;
            }
            window.fetch("/api/class.php?watch=" + encodeURIComponent(bar.dataset.code), {
                headers: { Accept: "application/json" },
                credentials: "same-origin"
            }).then(function (response) {
                return response.ok ? response.json() : null;
            }).then(function (data) {
                if (data && typeof data.paused === "boolean") {
                    StemLab.applyPause(data.paused);
                }
            }).catch(function () {
                return null;
            });
        }
        window.setInterval(watchPause, 8000);
    }

    function mountIdeas() {
        var box = document.getElementById("idea-box");
        var prompt = document.getElementById("idea-prompt");
        var options = document.getElementById("idea-options");
        var spec = weekSpec();
        if (!box || !prompt || !options) {
            return;
        }
        if (!spec || !spec.options) {
            box.hidden = true;
            return;
        }
        var sealed = currentSeal();
        var selected = sealed && sealed.idea ? sealed.idea : chosenIdea();
        box.hidden = false;
        prompt.textContent = spec.prompt;
        options.textContent = "";
        spec.options.forEach(function (option) {
            var button = document.createElement("button");
            button.type = "button";
            button.className = "btn btn-ghost btn-small";
            button.setAttribute("data-idea", option.id);
            button.textContent = option.text;
            var chosen = selected === option.id;
            button.setAttribute("aria-pressed", chosen ? "true" : "false");
            if (chosen) {
                button.classList.add("is-chosen");
            }
            button.disabled = !!sealed;
            button.addEventListener("click", function () {
                if (currentSeal()) {
                    return;
                }
                options.querySelectorAll("button").forEach(function (other) {
                    other.setAttribute("aria-pressed", "false");
                    other.classList.remove("is-chosen");
                });
                button.setAttribute("aria-pressed", "true");
                button.classList.add("is-chosen");
            });
            options.appendChild(button);
        });
    }

    function mountField() {
        applyWeek();
        paintSeal();
        if (window.MutationObserver) {
            [".readouts", "#live", "#sensitivity", "#ledger-detail", "#trial-log", "#model-break", "#diagnosis"].forEach(function (selector) {
                var root = document.querySelector(selector);
                if (!root) {
                    return;
                }
                new MutationObserver(function () {
                    holdMarks();
                }).observe(root, { childList: true, characterData: true, subtree: true });
            });
        }
        var sealButton = document.getElementById("seal-prediction");
        if (sealButton) {
            sealButton.addEventListener("click", commitSeal);
        }
        ["door-play", "door-course"].forEach(function (id) {
            var doorButton = document.getElementById(id);
            if (doorButton) {
                doorButton.addEventListener("click", paintSeal);
            }
        });
        var spec = FIELDS[labId()];
        var hint = document.getElementById("predict-hint");
        if (spec && hint) {
            hint.textContent = spec.question;
        }
        paintSense();
        paintLedger();
        paintMissions();
        paintMissionHome();
        restoreNotes();
        var panel = document.querySelector(".panel");
        if (panel) {
            var refreshBench = function () {
                paintSense();
                paintBreak();
                if (currentSeal() && lastReading) {
                    grade(lastReading);
                }
            };
            panel.addEventListener("input", refreshBench);
            panel.addEventListener("change", refreshBench);
            panel.addEventListener("click", refreshBench);
        }
        var radius = document.getElementById("stat-radius");
        if (radius && window.MutationObserver) {
            new MutationObserver(paintSense).observe(radius, { childList: true, characterData: true, subtree: true });
        }
        var pinButton = document.getElementById("pin-result");
        if (pinButton) {
            pinButton.addEventListener("click", function () {
                var current = FIELDS[labId()];
                if (!current || !lastReading || !Number.isFinite(lastReading[current.predictKey])) {
                    StemLab.toast("Finish a run, then pin it.");
                    return;
                }
                pin = { key: current.predictKey, value: lastReading[current.predictKey] };
                var pinEl = document.getElementById("pin-readout");
                if (pinEl) {
                    pinEl.textContent = "Pinned " + trim(pin.value) + " " + current.unit + ". The next result will show the difference.";
                }
            });
        }
        var report = document.getElementById("download-report");
        if (report) {
            report.addEventListener("click", downloadReport);
        }
        var card = document.getElementById("share-card");
        if (card) {
            card.addEventListener("click", downloadCard);
        }
        mountClassBar();
        paintOutbox();
        flushOutbox();
        window.addEventListener("online", flushOutbox);
    }

    function setupUrl() {
        var lab = StemLab.currentLab ? StemLab.currentLab() : null;
        if (!lab || typeof lab.getParams !== "function") {
            return "";
        }
        var url = new URL(window.location.href);
        url.searchParams.delete("demo");
        var params = lab.getParams();
        delete params.arranged;
        url.searchParams.set("setup", JSON.stringify(params));
        return url.toString();
    }

    function copyText(value, ok, fallback) {
        if (!value) {
            StemLab.toast(fallback);
            return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(value).then(function () {
                StemLab.toast(ok);
            }).catch(function () {
                StemLab.toast(fallback);
            });
            return;
        }
        StemLab.toast(fallback);
    }

    function mountExact() {
        document.querySelectorAll(".control input[type='range']").forEach(function (range) {
            if (!range.id || document.getElementById(range.id + "-exact")) {
                return;
            }
            var exact = document.createElement("input");
            exact.type = "number";
            exact.id = range.id + "-exact";
            exact.className = "exact";
            exact.min = range.min;
            exact.max = range.max;
            exact.step = range.step || "any";
            exact.value = range.value;
            var label = document.querySelector("label[for='" + range.id + "']");
            exact.setAttribute("aria-label", (label ? label.textContent : "Value") + ", exact");
            var row = range.parentElement.querySelector(".control-label") || range.parentElement;
            row.appendChild(exact);
            range.addEventListener("input", function () {
                if (document.activeElement !== exact) {
                    exact.value = range.value;
                }
            });
            exact.addEventListener("change", function () {
                var value = Number(exact.value);
                if (!Number.isFinite(value)) {
                    exact.value = range.value;
                    return;
                }
                var min = Number(range.min);
                var max = Number(range.max);
                if (value < min) {
                    value = min;
                }
                if (value > max) {
                    value = max;
                }
                range.value = String(value);
                exact.value = range.value;
                range.dispatchEvent(new Event("input", { bubbles: true }));
                range.dispatchEvent(new Event("change", { bubbles: true }));
            });
        });
    }

    function trialText() {
        var rows = [];
        document.querySelectorAll("#trial-log li").forEach(function (li) {
            if (li.classList.contains("empty")) {
                return;
            }
            var title = li.querySelector("strong");
            var detail = li.querySelector("span");
            rows.push((title ? title.textContent : "") + "\t" + (detail ? detail.textContent : ""));
        });
        return rows.join("\n");
    }

    function mountPalette() {
        var opener = document.getElementById("command-open");
        var dialog = document.createElement("div");
        dialog.className = "palette";
        dialog.hidden = true;
        dialog.setAttribute("role", "dialog");
        dialog.setAttribute("aria-modal", "true");
        dialog.setAttribute("aria-label", "Commands");
        var card = document.createElement("div");
        card.className = "palette-card";
        var field = document.createElement("input");
        field.type = "search";
        field.placeholder = "Jump, show, or copy";
        field.setAttribute("aria-label", "Filter commands");
        var list = document.createElement("ul");
        list.className = "palette-list";
        card.appendChild(field);
        card.appendChild(list);
        dialog.appendChild(card);
        document.body.appendChild(dialog);

        function commands() {
            var items = [
                { label: "Motion", hint: "Projectile laboratory", run: function () { window.location.href = "/simulations/projectile.php"; } },
                { label: "Orbits", hint: "Orbital laboratory", run: function () { window.location.href = "/simulations/orbital.php"; } },
                { label: "Gas", hint: "Ideal gas laboratory", run: function () { window.location.href = "/simulations/gas.php"; } },
                { label: "Sort", hint: "Sorting laboratory", run: function () { window.location.href = "/simulations/sort.php"; } },
                { label: "Search", hint: "Search laboratory", run: function () { window.location.href = "/simulations/search.php"; } },
                { label: "Home", hint: "Spectacles and what this device noticed", run: function () { window.location.href = "/"; } },
                { label: "Course", hint: "Six mechanics stations", run: function () { window.location.href = "/course.php"; } },
                { label: "Slope", hint: "Range on an incline", run: function () { window.location.href = "/simulations/slope.php"; } },
                { label: "Bounce", hint: "The next apex", run: function () { window.location.href = "/simulations/bounce.php"; } },
                { label: "Energy", hint: "Kinetic and potential", run: function () { window.location.href = "/simulations/energy.php"; } },
                { label: "Spring", hint: "One oscillation", run: function () { window.location.href = "/simulations/spring.php"; } },
                { label: "Collision", hint: "Two masses on a line", run: function () { window.location.href = "/simulations/collision.php"; } },
                { label: "Class", hint: "Join codes and hand-ins", run: function () { window.location.href = "/class.php"; } },
                { label: "Access", hint: "Language, text size, contrast, and motion", run: function () { var opener = document.getElementById("access-open"); if (opener) { opener.click(); } } }
            ];
            var show = document.getElementById("show-me");
            if (show) {
                items.unshift({ label: "Show me", hint: "Play this laboratory’s spectacle", run: function () { show.click(); } });
            }
            if (document.getElementById("copy-link")) {
                items.push({ label: "Copy link", hint: "Address that restores these controls", run: function () { document.getElementById("copy-link").click(); } });
            }
            if (document.getElementById("copy-trials")) {
                items.push({ label: "Copy trials", hint: "The trial log on this bench", run: function () { document.getElementById("copy-trials").click(); } });
            }
            if (document.getElementById("download-report")) {
                items.push({ label: "Download record", hint: "Notebook page with a checksum", run: function () { document.getElementById("download-report").click(); } });
            }
            if (document.getElementById("share-card")) {
                items.push({ label: "Share card", hint: "One image of this reading", run: function () { document.getElementById("share-card").click(); } });
            }
            if (document.getElementById("pin-result")) {
                items.push({ label: "Pin result", hint: "Measure the next run against this one", run: function () { document.getElementById("pin-result").click(); } });
            }
            return items;
        }

        var active = 0;
        var shown = [];

        function render() {
            var query = field.value.trim().toLowerCase();
            shown = commands().filter(function (item) {
                return !query || (item.label + " " + item.hint).toLowerCase().indexOf(query) !== -1;
            });
            if (active >= shown.length) {
                active = 0;
            }
            list.textContent = "";
            shown.forEach(function (item, index) {
                var li = document.createElement("li");
                var button = document.createElement("button");
                button.type = "button";
                if (index === active) {
                    button.className = "is-active";
                }
                var name = document.createElement("strong");
                name.textContent = item.label;
                var hint = document.createElement("span");
                hint.textContent = item.hint;
                button.appendChild(name);
                button.appendChild(hint);
                button.addEventListener("click", function () {
                    close();
                    item.run();
                });
                li.appendChild(button);
                list.appendChild(li);
            });
        }

        function open() {
            var tour = document.querySelector(".tour");
            if (tour && !tour.hidden) {
                return;
            }
            dialog.hidden = false;
            field.value = "";
            active = 0;
            render();
            field.focus();
        }

        function close() {
            dialog.hidden = true;
        }

        if (opener) {
            opener.addEventListener("click", function () {
                if (dialog.hidden) {
                    open();
                } else {
                    close();
                }
            });
        }
        field.addEventListener("input", function () {
            active = 0;
            render();
        });
        dialog.addEventListener("keydown", function (event) {
            if (event.key === "Escape") {
                event.preventDefault();
                close();
            } else if (event.key === "ArrowDown") {
                event.preventDefault();
                active = shown.length ? (active + 1) % shown.length : 0;
                render();
            } else if (event.key === "ArrowUp") {
                event.preventDefault();
                active = shown.length ? (active - 1 + shown.length) % shown.length : 0;
                render();
            } else if (event.key === "Enter" && shown[active]) {
                event.preventDefault();
                var run = shown[active].run;
                close();
                run();
            }
        });
        dialog.addEventListener("click", function (event) {
            if (event.target === dialog) {
                close();
            }
        });
        document.addEventListener("keydown", function (event) {
            if ((event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === "k") {
                event.preventDefault();
                if (dialog.hidden) {
                    open();
                } else {
                    close();
                }
            }
        });
    }

    function mountBench() {
        paintSeen();
        mountExact();
        mountField();
        mountPalette();
        var log = document.getElementById("trial-log");
        if (log && !log.children.length) {
            var empty = document.createElement("li");
            empty.className = "empty";
            empty.textContent = "Each finished run is kept here.";
            log.appendChild(empty);
        }
        var copyLink = document.getElementById("copy-link");
        if (copyLink) {
            copyLink.addEventListener("click", function () {
                var url = setupUrl();
                if (!url) {
                    return;
                }
                window.history.replaceState(null, "", url);
                copyText(url, "Link copied. Opening it restores this setup.", "The address bar now holds this setup.");
            });
        }
        var copyTrials = document.getElementById("copy-trials");
        if (copyTrials) {
            copyTrials.addEventListener("click", function () {
                var text = trialText();
                copyText(text, "Trials copied.", "Finish a run, then copy the log.");
            });
        }
    }

    document.addEventListener("stem-access", function () {
        if (document.getElementById("seal-prediction")) {
            paintSeal();
        }
    });
    document.addEventListener("DOMContentLoaded", mountBench);
}());
