(function () {
    "use strict";

    var KEY = "stem_lab_tour_v2";
    var SVG = "http://www.w3.org/2000/svg";
    var XHTML = "http://www.w3.org/1999/xhtml";
    var reduce = window.StemLab && StemLab.reducedMotion ? StemLab.reducedMotion() : window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var root = null;
    var svg = null;
    var hole = null;
    var ring = null;
    var fo = null;
    var pop = null;
    var kicker = null;
    var titleEl = null;
    var bodyEl = null;
    var hintEl = null;
    var dotsEl = null;
    var backBtn = null;
    var nextBtn = null;
    var live = null;

    var state = {
        open: false,
        surface: "",
        steps: [],
        index: 0,
        marks: []
    };
    var detach = [];
    var timer = 0;
    var frame = 0;
    var queued = false;

    function surfaceId() {
        if (document.body.classList.contains("home")) {
            return "home";
        }
        if (document.body.classList.contains("course")) {
            return "course";
        }
        if (document.body.classList.contains("class-page")) {
            return "class";
        }
        if (document.body.classList.contains("page-room")) {
            return "room";
        }
        return document.body.dataset.lab || "";
    }

    function loadSeen() {
        try {
            var parsed = JSON.parse(localStorage.getItem(KEY) || "{}");
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                return parsed;
            }
        } catch (error) {
            return {};
        }
        return {};
    }

    function seen(id) {
        return !!loadSeen()[id];
    }

    function mark(id) {
        if (!id) {
            return;
        }
        var data = loadSeen();
        data[id] = 1;
        try {
            localStorage.setItem(KEY, JSON.stringify(data));
        } catch (error) {
            /* Storage can be blocked. The tour still closes. */
        }
    }

    function byId(id) {
        return id ? document.getElementById(id) : null;
    }

    function controlOf(id) {
        var el = byId(id);
        if (!el) {
            return null;
        }
        return el.closest(".control") || el;
    }

    function list() {
        var nodes = [];
        for (var i = 0; i < arguments.length; i += 1) {
            if (arguments[i]) {
                nodes.push(arguments[i]);
            }
        }
        return nodes;
    }

    function signedIn() {
        return document.body.dataset.auth === "1";
    }

    function persistenceCopy() {
        if (signedIn()) {
            return {
                title: "Keep this setup",
                body: "Save preset stores the controls. Log run stores the result. Both are waiting on your bench."
            };
        }
        return {
            title: "Keep this setup",
            body: "The laboratory already runs. Sign in when you want this setup, and what it produced, kept on your bench."
        };
    }

    function homeSteps() {
        var account = signedIn()
            ? document.querySelector('.hero-center a[href="/dashboard.php"]')
            : document.querySelector('.hero-center a[href="/register.php"]');
        var last = signedIn()
            ? {
                title: "Your bench",
                body: "Saved setups and logged runs stay with your account. Open the bench whenever you want them back.",
                nodes: function () { return list(account); }
            }
            : {
                title: "Try it first",
                body: "Every laboratory runs without an account. Create one when you want the setup waiting tomorrow.",
                nodes: function () { return list(account); }
            };
        return [
            {
                title: "Start here",
                body: "Five laboratories run with no account. The mechanics course is twelve weeks on six of those benches, and it keeps the measured figures closed until you seal a prediction.",
                nodes: function () { return list(document.querySelector(".hero-center")); }
            },
            {
                title: "Five laboratories",
                body: "Type to filter the list. Press Enter to open a match, or press 1 through 5.",
                nodes: function () { return list(document.querySelector(".launcher")); },
                acts: [{ id: "lab-filter", event: "input" }],
                focus: "lab-filter",
                allowHomeKeys: true
            },
            {
                title: "The twelve weeks",
                body: "Each week names a band the opening controls miss. The common miss is not written on this list. You meet the choices on the bench, and you seal one before the figures open.",
                nodes: function () { return list(document.getElementById("course-title") ? document.getElementById("course-title").closest("section") : null); }
            },
            doorStep(),
            last
        ];
    }

    function doorStep() {
        return {
            title: "Play or Course",
            body: "Play keeps the picture and hides the formula, the seal, and the notebook. Course asks for an idea and a number. The measured figures stay closed until you seal them.",
            nodes: function () { return list(document.getElementById("door-play"), document.getElementById("door-course")); }
        };
    }

    function courseSteps() {
        return [
            {
                title: "Twelve weeks",
                body: "Each card names the task and the band. It does not name the common miss. That choice waits on the bench.",
                nodes: function () { return list(document.querySelector(".course-list")); }
            },
            {
                title: "Open one week",
                body: "A week opens its bench with the course door on. Seal an idea and a number before the measured figures appear.",
                nodes: function () { return list(document.querySelector(".course-list a")); }
            },
            doorStep()
        ];
    }

    function classSteps() {
        var steps = [
            {
                title: "Open or join",
                body: "A teacher opens a class and shares a six-letter code. A student joins with that code. The same formula the notebook checks is the one the server marks.",
                nodes: function () { return list(document.getElementById("class-name"), document.getElementById("join-code")); }
            }
        ];
        var post = document.querySelector(".post-course");
        if (post) {
            steps.push({
                title: "Post the twelve weeks",
                body: "One action posts every week: the band, the course door, and the quantity the server will mark. Pressing it again does not add a second copy.",
                nodes: function () { return list(post); }
            });
        }
        var record = document.querySelector(".marking-record");
        if (record) {
            steps.push({
                title: "The marking record",
                body: "Seals, ideas, hand-ins, and refusals are listed here. A later sitting counts only when the same student already has a first one. A first idea is not yet a change in thinking.",
                nodes: function () { return list(record.closest("section") || record); }
            });
        }
        return steps;
    }

    function roomSteps() {
        var board = document.getElementById("room");
        if (board) {
            return [
                {
                    title: "The live board",
                    body: "This is the class, projected. It shows who is closest to the posted band. Names can be hidden from the room while the teacher still sees them.",
                    nodes: function () { return list(board); }
                },
                {
                    title: "The job on the board",
                    body: "The line above the board is the assignment the class is working. It updates while the room stays open.",
                    nodes: function () { return list(document.getElementById("room-task"), document.querySelector(".page-head")); }
                }
            ];
        }
        return [
            {
                title: "Project a class",
                body: "Enter the six-letter join code. The board is the same class the students hand in to.",
                nodes: function () { return list(document.getElementById("room-code")); }
            }
        ];
    }

    function labSteps(id) {
        var keep = persistenceCopy();
        keep.nodes = function () { return list(document.querySelector(".preset-box")); };
        var stage = {
            nodes: function () { return list(document.querySelector(".stage")); }
        };
        var readouts = {
            title: "The numbers match the picture",
            body: "These readouts are the same quantities the canvas is drawing.",
            nodes: function () { return list(document.querySelector(".readouts")); }
        };
        var hands = {
            projectile: {
                title: "Change the angle",
                body: "Drag the launch angle. The predicted arc follows before you fire.",
                nodes: function () { return list(controlOf("angle")); },
                acts: [{ id: "angle", event: "input" }],
                focus: "angle"
            },
            orbital: {
                title: "Change the star",
                body: "Drag the star mass. A heavier star pulls the orbits into new shapes.",
                nodes: function () { return list(controlOf("star-mass")); },
                acts: [{ id: "star-mass", event: "input" }],
                focus: "star-mass"
            },
            gas: {
                title: "Change the heat",
                body: "Drag the temperature. The particles are already moving, and heat changes how fast they hit the walls.",
                nodes: function () { return list(controlOf("temperature")); },
                acts: [{ id: "temperature", event: "input" }],
                focus: "temperature"
            },
            sort: {
                title: "Choose how it sorts",
                body: "Pick an algorithm or drag the speed. Start plays the sort when you want the bars to move.",
                nodes: function () { return list(controlOf("algorithm"), controlOf("speed")); },
                acts: [{ id: "algorithm", event: "change" }, { id: "speed", event: "input" }],
                focus: "algorithm"
            },
            search: {
                title: "Choose how it searches",
                body: "Switch linear and binary, or drag the speed. The row stays ready either way.",
                nodes: function () { return list(controlOf("algorithm"), controlOf("speed")); },
                acts: [{ id: "algorithm", event: "change" }, { id: "speed", event: "input" }],
                focus: "algorithm"
            },
            slope: {
                title: "Tip the incline",
                body: "Drag the incline. The distance along the slope is the landing this bench can mark. The flat-ground range is a different length.",
                nodes: function () { return list(controlOf("incline")); },
                acts: [{ id: "incline", event: "input" }],
                focus: "incline"
            },
            bounce: {
                title: "Choose the bounce",
                body: "Drag the restitution. The next apex and the one after it are what a course week can ask you to seal.",
                nodes: function () { return list(controlOf("restitution")); },
                acts: [{ id: "restitution", event: "input" }],
                focus: "restitution"
            },
            energy: {
                title: "Change the toss",
                body: "Drag the upward speed. The total and the apex are separate quantities, and a week marks only the one it names.",
                nodes: function () { return list(controlOf("speed")); },
                acts: [{ id: "speed", event: "input" }],
                focus: "speed"
            },
            spring: {
                title: "Change the spring",
                body: "Drag the stiffness. A week may mark the period, or the energy stored in the pull. Those are different numbers.",
                nodes: function () { return list(controlOf("stiffness")); },
                acts: [{ id: "stiffness", event: "input" }],
                focus: "stiffness"
            },
            collision: {
                title: "Set the meeting",
                body: "Drag a mass or the restitution. The marked number is the second speed. The week says which meeting you are aiming at.",
                nodes: function () { return list(controlOf("m1"), controlOf("restitution")); },
                acts: [{ id: "restitution", event: "input" }],
                focus: "restitution"
            }
        };
        var view = {
            projectile: {
                title: "The predicted path",
                body: "The faint curve is the flight for this angle and speed. Launch sends the shell along it."
            },
            orbital: {
                title: "The orbits are live",
                body: "Bodies keep moving. Click empty space, or use Add planet, when you want another one."
            },
            gas: {
                title: "The chamber is already moving",
                body: "Particles bounce off the walls. Temperature is the variable this bench is built to change."
            },
            sort: {
                title: "Each bar is a value",
                body: "Amber is a comparison, rose is a swap, and green is a value in its final place."
            },
            search: {
                title: "A row ready to search",
                body: "Amber is the cell being checked, dim bars are eliminated, and green is a match."
            }
        };
        var telemetry = {
            projectile: "Time, height, and distance update with the flight.",
            orbital: "Count, speed, and radius follow the planet you select.",
            gas: "Mean speed and the pressure index rise and fall with the chamber.",
            sort: "Comparisons and swaps count what the algorithm just did.",
            search: "Checks and the target update as the search runs.",
            slope: "Range along the slope, and the gap against flat ground, follow the incline.",
            bounce: "The next apex and the second apex follow the restitution.",
            energy: "The total and the apex follow the toss.",
            spring: "Period and stored energy follow the mass, the stiffness, and the pull.",
            collision: "The second speed follows the two masses and the restitution."
        };
        var viewExtra = {
            slope: {
                title: "The shell meets the slope",
                body: "The incline is part of the flight. Launch sends the shell until it meets that line."
            },
            bounce: {
                title: "The drop and the rebound",
                body: "The ball falls and returns. The dashed line is the next apex the bench can mark."
            },
            energy: {
                title: "Two parts of one toss",
                body: "Kinetic and potential trade as the ball rises. The week tells you which of those numbers to seal."
            },
            spring: {
                title: "One oscillation",
                body: "The mass moves about the rest point. Period and stored energy are both on the bench, and a week marks only one of them."
            },
            collision: {
                title: "Two masses on a line",
                body: "They meet once. The second speed is the quantity a course week marks."
            }
        };
        var sealedCopy = document.body.classList.contains("await-seal")
            ? "These figures stay closed until you seal a prediction. The picture is already on the bench."
            : (telemetry[id] || "These readouts are the same quantities the canvas is drawing.");
        var steps = [Object.assign({}, stage, view[id] || viewExtra[id] || { title: "The bench", body: "The picture and the controls are the same model." })];
        steps.push(doorStep());
        var idea = document.getElementById("idea-box");
        if (idea && !idea.hidden) {
            steps.push({
                title: "Commit to an idea",
                body: "Pick the sentence you believe. The buttons are the choices. None of them is marked as the answer.",
                nodes: function () { return list(idea); }
            });
        }
        var seal = document.getElementById("seal-prediction");
        if (seal) {
            steps.push({
                title: "Seal, then the mark opens",
                body: "Type the quantity this week asks for, then press Seal prediction. Until that seal, the measured figures stay off the page. After it, the bench shows its number and where the model breaks.",
                nodes: function () { return list(document.getElementById("predict"), seal); }
            });
        }
        if (hands[id]) {
            steps.push(hands[id]);
        }
        steps.push(Object.assign({}, readouts, { body: sealedCopy }));
        var broken = document.getElementById("model-break");
        if (broken) {
            steps.push({
                title: "Where the model breaks",
                body: "After the seal, this line compares the closed form with a second reading. The mark stays the closed form the week named.",
                nodes: function () { return list(broken); }
            });
        }
        var bar = document.getElementById("class-bar");
        if (bar && !bar.hidden) {
            steps.push({
                title: "Hand the bench in",
                body: "Hand in sends the sealed number to the class. The server computes the mark again and refuses a number that does not match the formula.",
                nodes: function () { return list(bar); }
            });
        }
        steps.push(keep);
        return steps;
    }

    function stepsFor(id) {
        if (id === "home") {
            return homeSteps();
        }
        if (id === "course") {
            return courseSteps();
        }
        if (id === "class") {
            return classSteps();
        }
        if (id === "room") {
            return roomSteps();
        }
        return labSteps(id);
    }

    function ensure() {
        if (root) {
            return;
        }
        root = document.createElement("div");
        root.className = "tour";
        root.hidden = true;

        svg = document.createElementNS(SVG, "svg");
        svg.setAttribute("class", "tour-svg");
        svg.setAttribute("preserveAspectRatio", "none");

        var defs = document.createElementNS(SVG, "defs");
        var mask = document.createElementNS(SVG, "mask");
        mask.setAttribute("id", "stem-tour-mask");
        var maskFill = document.createElementNS(SVG, "rect");
        maskFill.setAttribute("class", "tour-mask-fill");
        maskFill.setAttribute("fill", "#fff");
        hole = document.createElementNS(SVG, "rect");
        hole.setAttribute("class", "tour-hole");
        hole.setAttribute("rx", "16");
        mask.appendChild(maskFill);
        mask.appendChild(hole);
        defs.appendChild(mask);

        var shade = document.createElementNS(SVG, "rect");
        shade.setAttribute("class", "tour-shade");
        shade.setAttribute("mask", "url(#stem-tour-mask)");
        ring = document.createElementNS(SVG, "rect");
        ring.setAttribute("class", "tour-ring");
        ring.setAttribute("rx", "16");
        fo = document.createElementNS(SVG, "foreignObject");
        fo.setAttribute("class", "tour-window");

        pop = document.createElementNS(XHTML, "div");
        pop.setAttribute("class", "tour-pop");
        pop.setAttribute("role", "dialog");
        pop.setAttribute("aria-modal", "false");
        pop.setAttribute("aria-labelledby", "tour-title");
        pop.setAttribute("aria-describedby", "tour-body");

        var top = document.createElementNS(XHTML, "div");
        top.setAttribute("class", "tour-top");
        kicker = document.createElementNS(XHTML, "p");
        kicker.setAttribute("class", "tour-kicker");
        kicker.id = "tour-kicker";
        dotsEl = document.createElementNS(XHTML, "div");
        dotsEl.setAttribute("class", "tour-dots");
        dotsEl.setAttribute("aria-hidden", "true");
        top.appendChild(kicker);
        top.appendChild(dotsEl);

        titleEl = document.createElementNS(XHTML, "h2");
        titleEl.id = "tour-title";
        bodyEl = document.createElementNS(XHTML, "p");
        bodyEl.id = "tour-body";
        hintEl = document.createElementNS(XHTML, "p");
        hintEl.className = "tour-hint";
        hintEl.hidden = true;
        hintEl.textContent = "Using the highlighted control continues the tour.";

        var actions = document.createElementNS(XHTML, "div");
        actions.setAttribute("class", "tour-actions");
        backBtn = document.createElementNS(XHTML, "button");
        backBtn.type = "button";
        backBtn.className = "btn btn-ghost btn-small";
        backBtn.id = "tour-back";
        backBtn.textContent = "Back";
        nextBtn = document.createElementNS(XHTML, "button");
        nextBtn.type = "button";
        nextBtn.className = "btn btn-primary btn-small";
        nextBtn.id = "tour-next";
        nextBtn.textContent = "Next";
        var skip = document.createElementNS(XHTML, "button");
        skip.type = "button";
        skip.className = "tour-skip";
        skip.id = "tour-skip";
        skip.textContent = "Skip tour";
        actions.appendChild(backBtn);
        actions.appendChild(nextBtn);
        actions.appendChild(skip);

        live = document.createElementNS(XHTML, "p");
        live.className = "sr-only";
        live.setAttribute("aria-live", "polite");

        pop.appendChild(top);
        pop.appendChild(titleEl);
        pop.appendChild(bodyEl);
        pop.appendChild(hintEl);
        pop.appendChild(actions);
        pop.appendChild(live);
        fo.appendChild(pop);

        svg.appendChild(defs);
        svg.appendChild(shade);
        svg.appendChild(ring);
        svg.appendChild(fo);
        root.appendChild(svg);
        document.body.appendChild(root);

        shade.setAttribute("aria-hidden", "true");
        ring.setAttribute("aria-hidden", "true");

        backBtn.addEventListener("click", function () { go(state.index - 1); });
        nextBtn.addEventListener("click", function () {
            if (state.index >= state.steps.length - 1) {
                finish(true);
            } else {
                go(state.index + 1);
            }
        });
        skip.addEventListener("click", function () { finish(true); });
    }

    function clearStep() {
        window.clearTimeout(timer);
        timer = 0;
        detach.forEach(function (fn) { fn(); });
        detach = [];
        state.marks.forEach(function (el) { el.classList.remove("tour-mark"); });
        state.marks = [];
    }

    function syncViewport() {
        var w = window.innerWidth;
        var h = window.innerHeight;
        svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        var fill = svg.querySelector(".tour-mask-fill");
        var shade = svg.querySelector(".tour-shade");
        [fill, shade].forEach(function (rect) {
            rect.setAttribute("x", "0");
            rect.setAttribute("y", "0");
            rect.setAttribute("width", String(w));
            rect.setAttribute("height", String(h));
        });
    }

    function union(nodes) {
        var box = null;
        nodes.forEach(function (el) {
            var rect = el.getBoundingClientRect();
            if (rect.width < 2 && rect.height < 2) {
                return;
            }
            if (!box) {
                box = { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom };
                return;
            }
            box.top = Math.min(box.top, rect.top);
            box.left = Math.min(box.left, rect.left);
            box.right = Math.max(box.right, rect.right);
            box.bottom = Math.max(box.bottom, rect.bottom);
        });
        if (!box) {
            return null;
        }
        var pad = 10;
        var left = Math.max(8, box.left - pad);
        var top = Math.max(8, box.top - pad);
        var right = Math.min(window.innerWidth - 8, box.right + pad);
        var bottom = Math.min(window.innerHeight - 8, box.bottom + pad);
        return {
            left: left,
            top: top,
            width: Math.max(24, right - left),
            height: Math.max(24, bottom - top)
        };
    }

    function overlap(x, y, w, h, box) {
        var x2 = Math.min(x + w, box.left + box.width) - Math.max(x, box.left);
        var y2 = Math.min(y + h, box.top + box.height) - Math.max(y, box.top);
        var area = (x2 > 0 ? x2 : 0) * (y2 > 0 ? y2 : 0);
        var off = 0;
        if (x < 12) { off += 12 - x; }
        if (y < 12) { off += 12 - y; }
        if (x + w > window.innerWidth - 12) { off += x + w - (window.innerWidth - 12); }
        if (y + h > window.innerHeight - 12) { off += y + h - (window.innerHeight - 12); }
        return area + off * 800;
    }

    function place(box) {
        syncViewport();
        var margin = 16;
        var vw = window.innerWidth;
        var vh = window.innerHeight;
        var width = Math.min(360, vw - margin * 2);
        fo.setAttribute("width", String(width));
        fo.setAttribute("height", "640");
        fo.setAttribute("x", "0");
        fo.setAttribute("y", "0");
        var cardHeight = Math.ceil(Math.max(pop.scrollHeight, pop.getBoundingClientRect().height)) + 8;
        fo.setAttribute("height", String(cardHeight));

        var spots = [
            { x: box.left, y: box.top + box.height + margin },
            { x: box.left, y: box.top - margin - cardHeight },
            { x: box.left + box.width + margin, y: box.top },
            { x: box.left - margin - width, y: box.top },
            { x: vw - width - margin, y: vh - cardHeight - margin },
            { x: margin, y: margin + 68 }
        ];
        var best = spots[0];
        var bestScore = Infinity;
        spots.forEach(function (spot) {
            var score = overlap(spot.x, spot.y, width, cardHeight, box);
            if (score < bestScore) {
                bestScore = score;
                best = spot;
            }
        });
        var x = Math.max(margin, Math.min(best.x, vw - width - margin));
        var y = Math.max(margin, Math.min(best.y, vh - cardHeight - margin));
        fo.setAttribute("x", String(Math.round(x)));
        fo.setAttribute("y", String(Math.round(y)));
        fo.setAttribute("width", String(Math.round(width)));

        hole.setAttribute("x", String(Math.round(box.left)));
        hole.setAttribute("y", String(Math.round(box.top)));
        hole.setAttribute("width", String(Math.round(box.width)));
        hole.setAttribute("height", String(Math.round(box.height)));
        ring.setAttribute("x", String(Math.round(box.left)));
        ring.setAttribute("y", String(Math.round(box.top)));
        ring.setAttribute("width", String(Math.round(box.width)));
        ring.setAttribute("height", String(Math.round(box.height)));
    }

    function paint() {
        frame = 0;
        if (!state.open) {
            return;
        }
        var step = state.steps[state.index];
        var nodes = step && step.nodes ? step.nodes().filter(Boolean) : [];
        var box = union(nodes);
        if (!box) {
            hole.setAttribute("width", "0");
            ring.setAttribute("width", "0");
            return;
        }
        place(box);
    }

    function schedule() {
        if (frame) {
            return;
        }
        frame = window.requestAnimationFrame(paint);
    }

    function focusables(step) {
        var items = [];
        var target = step.focus ? byId(step.focus) : null;
        if (target && !target.disabled && target.getAttribute("aria-disabled") !== "true") {
            items.push(target);
        }
        if (!backBtn.hidden) {
            items.push(backBtn);
        }
        items.push(nextBtn);
        items.push(document.getElementById("tour-skip"));
        return items;
    }

    function bindKeys(step) {
        function onKey(event) {
            if (!state.open) {
                return;
            }
            if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                finish(true);
                return;
            }
            if (event.key === "Tab") {
                var items = focusables(step);
                if (items.length === 0) {
                    return;
                }
                var current = items.indexOf(document.activeElement);
                var nextIndex = current;
                if (event.shiftKey) {
                    nextIndex = current <= 0 ? items.length - 1 : current - 1;
                } else {
                    nextIndex = current === items.length - 1 || current === -1 ? 0 : current + 1;
                }
                event.preventDefault();
                event.stopPropagation();
                items[nextIndex].focus();
                return;
            }
            var active = document.activeElement;
            var typing = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT");
            if (!typing && !step.allowHomeKeys && (event.key === "/" || /^[1-5]$/.test(event.key))) {
                event.preventDefault();
                event.stopPropagation();
            }
        }
        document.addEventListener("keydown", onKey, true);
        detach.push(function () { document.removeEventListener("keydown", onKey, true); });
    }

    function bindAction(step) {
        if (!step.acts) {
            return;
        }
        var captured = state.index;
        function arm() {
            window.clearTimeout(timer);
            timer = window.setTimeout(function () {
                if (state.open && state.index === captured) {
                    go(captured + 1);
                }
            }, 560);
        }
        step.acts.forEach(function (act) {
            var el = byId(act.id);
            if (!el) {
                return;
            }
            function onAct() {
                arm();
            }
            el.addEventListener(act.event, onAct);
            detach.push(function () { el.removeEventListener(act.event, onAct); });
        });
    }

    function go(index) {
        if (!state.open) {
            return;
        }
        clearStep();
        if (index < 0) {
            index = 0;
        }
        if (index >= state.steps.length) {
            finish(true);
            return;
        }
        state.index = index;
        var step = state.steps[index];
        var total = state.steps.length;
        kicker.textContent = "Step " + (index + 1) + " of " + total;
        titleEl.textContent = step.title;
        bodyEl.textContent = step.body;
        hintEl.hidden = !step.acts;
        backBtn.hidden = index === 0;
        nextBtn.textContent = index === total - 1 ? "Done" : "Next";
        dotsEl.textContent = "";
        for (var i = 0; i < total; i += 1) {
            var dot = document.createElementNS(XHTML, "i");
            if (i === index) {
                dot.setAttribute("class", "is-current");
            }
            dotsEl.appendChild(dot);
        }
        live.textContent = kicker.textContent + ". " + step.title + ". " + step.body;

        var nodes = step.nodes ? step.nodes().filter(Boolean) : [];
        nodes.forEach(function (el) {
            el.classList.add("tour-mark");
            state.marks.push(el);
        });
        if (nodes[0] && typeof nodes[0].scrollIntoView === "function") {
            nodes[0].scrollIntoView({
                block: "center",
                inline: "nearest",
                behavior: reduce ? "auto" : "smooth"
            });
        }
        bindAction(step);
        bindKeys(step);
        paint();
        var focusTarget = step.focus ? byId(step.focus) : null;
        if (!focusTarget || focusTarget.disabled) {
            focusTarget = nextBtn;
        }
        window.setTimeout(function () {
            if (state.open && state.index === index) {
                focusTarget.focus({ preventScroll: true });
            }
        }, reduce ? 0 : 260);
    }

    function finish(remember) {
        if (!state.open) {
            return;
        }
        clearStep();
        state.open = false;
        root.hidden = true;
        if (remember) {
            mark(state.surface);
        }
        var replay = document.getElementById("tour-replay");
        if (replay) {
            replay.focus({ preventScroll: true });
        }
    }

    function start(id) {
        var steps = stepsFor(id).filter(function (step) {
            var nodes = step.nodes ? step.nodes().filter(Boolean) : [];
            return nodes.length > 0;
        });
        if (steps.length === 0) {
            return;
        }
        ensure();
        clearStep();
        queued = false;
        state.open = true;
        state.surface = id;
        state.steps = steps;
        state.index = 0;
        root.hidden = false;
        go(0);
    }

    function whenClear(fn) {
        if (!document.getElementById("consent")) {
            fn();
            return;
        }
        var observer = new MutationObserver(function () {
            if (!document.getElementById("consent")) {
                observer.disconnect();
                fn();
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    function boot() {
        var replay = document.getElementById("tour-replay");
        if (replay) {
            replay.addEventListener("click", function () {
                var id = surfaceId();
                if (!id) {
                    window.location.href = "/?tour=1";
                    return;
                }
                whenClear(function () { start(id); });
            });
        }
        window.addEventListener("resize", schedule);
        window.addEventListener("scroll", schedule, true);
        window.addEventListener("pagehide", function () {
            if (state.open) {
                mark(state.surface);
            }
        });

        var params = new URLSearchParams(window.location.search);
        var force = params.get("tour") === "1";
        if (force) {
            params.delete("tour");
            var query = params.toString();
            window.history.replaceState(null, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
        }
        var id = surfaceId();
        if (!id) {
            return;
        }
        if (!force && (seen(id) || params.get("demo") === "1")) {
            return;
        }
        queued = true;
        whenClear(function () {
            window.setTimeout(function () {
                if (queued) {
                    start(id);
                }
            }, 640);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot, { once: true });
    } else {
        boot();
    }
}());
