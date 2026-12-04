(function () {
    "use strict";

    var KEY = "stem_lab_seen";
    var NOTES_KEY = "stem_lab_notes";
    var MISSION_KEY = "stem_lab_missions";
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
        var now = window.performance.now();
        if (!force && now - saidAt < 700) {
            return;
        }
        saidAt = now;
        el.textContent = text;
    };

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
    };

    var pin = null;
    var lastReading = null;

    function labId() {
        return document.body.dataset.lab || "";
    }

    function signed(value) {
        var text = trim(value);
        return value >= 0 ? "+" + text : text;
    }

    function trim(value) {
        if (!Number.isFinite(value)) {
            return "—";
        }
        var abs = Math.abs(value);
        var digits = abs >= 100 ? 2 : (abs >= 1 ? 3 : 4);
        return value.toFixed(digits);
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

    function senseProjectile() {
        var angle = Number(document.getElementById("angle").value);
        var velocity = Number(document.getElementById("velocity").value);
        var gravity = Number(document.getElementById("gravity").value);
        if (!(gravity > 0) || !Number.isFinite(angle) || !Number.isFinite(velocity)) {
            return "";
        }
        var radians = angle * Math.PI / 180;
        var sin2 = Math.sin(2 * radians);
        var cos2 = Math.cos(2 * radians);
        var perDegree = (2 * velocity * velocity * cos2 / gravity) * (Math.PI / 180);
        var perSpeed = 2 * velocity * sin2 / gravity;
        var degreeLine = Math.abs(perDegree) < 0.15
            ? "This angle is near the top of the range curve, so one more degree barely moves the landing."
            : "One more degree moves the landing " + signed(perDegree) + " m.";
        return degreeLine + " One more metre per second moves it " + signed(perSpeed) + " m. Another 0.1 m/s² of gravity moves it " + signed(-velocity * velocity * sin2 / (gravity * gravity) * 0.1) + " m.";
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
        var perStep = -speed / (2 * radius);
        return "A circular orbit at this distance moves at " + trim(speed) + ". One step farther out changes that speed by " + trim(perStep) + ". Doubling the distance divides the speed by √2.";
    }

    function senseGas() {
        var temperature = Number(document.getElementById("temperature").value);
        if (!(temperature > 0)) {
            return "";
        }
        var mean = 165 * Math.sqrt(temperature / 300);
        var perKelvin = 165 / (2 * Math.sqrt(300 * temperature));
        return "The theory mean is " + trim(mean) + ". One more kelvin changes it by " + signed(perKelvin) + ". Doubling the heat multiplies the mean by √2, about 1.41, not by two.";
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
        }
    };

    function paintSense() {
        var spec = FIELDS[labId()];
        var el = document.getElementById("sensitivity");
        if (!spec || !el) {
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
        el.textContent = count
            ? count + " of 15 missions finished on this browser."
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
        var guess = rawGuess === "" ? NaN : Number(rawGuess);
        var actual = reading[spec.predictKey];
        if (Number.isFinite(actual) && Number.isFinite(guess)) {
            reading = Object.assign({ predicted: guess }, reading);
            var score = document.getElementById("predict-score");
            if (score) {
                var diff = actual - guess;
                var percent = guess !== 0 ? (diff / Math.abs(guess)) * 100 : null;
                score.textContent = "You wrote " + trim(guess) + " " + spec.unit + ". The bench measured " + trim(actual) + " " + spec.unit + ". Difference " + signed(diff) + (percent === null ? "." : " (" + signed(percent) + "%).");
            }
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

    function buildReport() {
        var spec = FIELDS[labId()];
        var lab = StemLab.currentLab ? StemLab.currentLab() : null;
        var title = document.querySelector("h1");
        var lines = [
            "Interactive STEM Lab",
            title ? title.textContent.trim() : "Laboratory",
            new Date().toISOString(),
            ""
        ];
        if (spec) {
            lines.push("Question");
            lines.push(spec.question);
            lines.push("");
        }
        if (lab && typeof lab.getParams === "function") {
            lines.push("Setup");
            var params = lab.getParams();
            Object.keys(params).forEach(function (key) {
                var value = params[key];
                lines.push(key + ": " + (typeof value === "object" ? JSON.stringify(value) : String(value)));
            });
            lines.push("");
        }
        ["predict-score", "pin-readout", "sensitivity"].forEach(function (id) {
            var el = document.getElementById(id);
            if (el && el.textContent) {
                lines.push(el.textContent);
                lines.push("");
            }
        });
        var missions = document.querySelectorAll("#missions li");
        if (missions.length) {
            lines.push("Missions");
            Array.prototype.forEach.call(missions, function (item) {
                lines.push("- " + item.textContent.replace(/\s+/g, " ").trim());
            });
            lines.push("");
        }
        var notes = readJson(NOTES_KEY)[labId()];
        if (Array.isArray(notes) && notes.length) {
            lines.push("Trials");
            notes.forEach(function (item) {
                lines.push((item.title || "Trial") + " — " + (item.detail || ""));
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
        link.download = "stem-lab-" + (labId() || "bench") + ".txt";
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
        StemLab.toast("Report downloaded.");
    }

    function mountField() {
        var spec = FIELDS[labId()];
        var hint = document.getElementById("predict-hint");
        if (spec && hint) {
            hint.textContent = spec.question;
        }
        paintSense();
        paintMissions();
        paintMissionHome();
        restoreNotes();
        var panel = document.querySelector(".panel");
        if (panel) {
            panel.addEventListener("input", paintSense);
            panel.addEventListener("change", paintSense);
            panel.addEventListener("click", paintSense);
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
    }

    function setupUrl() {
        var lab = StemLab.currentLab ? StemLab.currentLab() : null;
        if (!lab || typeof lab.getParams !== "function") {
            return "";
        }
        var url = new URL(window.location.href);
        url.searchParams.delete("demo");
        url.searchParams.set("setup", JSON.stringify(lab.getParams()));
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
                { label: "Home", hint: "Spectacles and what this device noticed", run: function () { window.location.href = "/"; } }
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
                items.push({ label: "Download report", hint: "A text record of this bench", run: function () { document.getElementById("download-report").click(); } });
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

    document.addEventListener("DOMContentLoaded", mountBench);
}());
