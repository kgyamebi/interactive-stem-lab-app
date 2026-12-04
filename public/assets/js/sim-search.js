(function () {
    "use strict";

    var IDLE = "#3ec8e0";
    var CHECK = "#ffd27a";
    var GONE = "#355068";
    var FOUND = "#8ee0b8";
    var canvas = null;
    var sorted = [];
    var values = [];
    var colors = [];
    var steps = 0;
    var status = "Ready";
    var remaining = 0;
    var foundIndex = -1;
    var windowRange = null;
    var token = 0;
    var paused = false;
    var stepping = false;
    var sample = null;

    function seeds() {
        if (!sample) {
            sample = window.StemLab.bindSeed("sample-seed", "seed-out");
        }
        return sample;
    }

    function algorithm() { return document.getElementById("algorithm").value; }
    function size() { return Number(document.getElementById("size").value) || 21; }
    function speed() { return Number(document.getElementById("speed").value) || 55; }
    function target() { return Number(document.getElementById("target").value) || 0; }
    function checks(count) { return count + (count === 1 ? " check" : " checks"); }

    function makeSorted(count, random) {
        var pool = [];
        var i;
        for (i = 1; i <= count * 3; i += 1) {
            pool.push(i);
        }
        for (i = pool.length - 1; i > 0; i -= 1) {
            var j = Math.floor(random() * (i + 1));
            var tmp = pool[i];
            pool[i] = pool[j];
            pool[j] = tmp;
        }
        return pool.slice(0, count).sort(function (a, b) { return a - b; });
    }

    function shuffleInPlace(list, random) {
        var i;
        for (i = list.length - 1; i > 0; i -= 1) {
            var j = Math.floor(random() * (i + 1));
            var tmp = list[i];
            list[i] = list[j];
            list[j] = tmp;
        }
    }

    function resetArray(count, seed) {
        seeds().write(seed === undefined ? seeds().read() : seed);
        sorted = makeSorted(count, window.StemLab.mulberry32(seeds().current()));
        steps = 0;
        status = "Ready";
        foundIndex = -1;
        windowRange = null;
        displayOrder();
        colors = values.map(function () { return IDLE; });
        publish();
        draw();
    }

    function displayOrder() {
        var box = document.getElementById("shuffle-order");
        if (algorithm() === "binary") {
            values = sorted.slice();
            box.checked = false;
            box.disabled = true;
            return;
        }
        box.disabled = false;
        values = sorted.slice();
        if (box.checked) {
            shuffleInPlace(values, window.StemLab.mulberry32((seeds().current() + 1) >>> 0));
        }
    }

    function publish() {
        document.getElementById("size-out").textContent = String(size());
        document.getElementById("speed-out").textContent = String(speed());
        document.getElementById("stat-steps").textContent = String(steps);
        document.getElementById("stat-target").textContent = String(target());
        document.getElementById("stat-status").textContent = status;
        var seedOut = document.getElementById("seed-out");
        if (seedOut && sample) {
            seedOut.textContent = String(sample.current());
        }
        if (window.StemLab.mirrorRanges) {
            window.StemLab.mirrorRanges();
        }
        if (window.StemLab.refreshNotebook) {
            window.StemLab.refreshNotebook();
        }
    }

    function announce() {
        var live = document.getElementById("live");
        if (live) {
            live.textContent = status + ". Checks " + steps + ". Target " + target() + ".";
        }
    }

    function draw() {
        var fit = window.StemLab.fitCanvas(canvas);
        window.StemBars.draw(fit.ctx, fit.width, fit.height, values, colors, windowRange);
    }

    function paint(lo, hi, check, found) {
        colors = values.map(function (_, index) {
            if (found === index) {
                return FOUND;
            }
            if (index < lo || index > hi) {
                return GONE;
            }
            if (index === check) {
                return CHECK;
            }
            return IDLE;
        });
        windowRange = lo <= hi ? { lo: lo, hi: hi } : null;
        publish();
        draw();
    }

    function* linear(arr, goal) {
        var i;
        for (i = 0; i < arr.length; i += 1) {
            yield { op: "check", lo: i, hi: arr.length - 1, index: i };
            if (arr[i] === goal) {
                yield { op: "found", lo: i, hi: i, index: i };
                return;
            }
        }
        yield { op: "absent", lo: arr.length, hi: -1, index: -1 };
    }

    function* binary(arr, goal) {
        var lo = 0;
        var hi = arr.length - 1;
        while (lo <= hi) {
            var mid = Math.floor((lo + hi) / 2);
            yield { op: "check", lo: lo, hi: hi, index: mid };
            if (arr[mid] === goal) {
                yield { op: "found", lo: mid, hi: mid, index: mid };
                return;
            }
            if (arr[mid] < goal) {
                lo = mid + 1;
            } else {
                hi = mid - 1;
            }
            yield { op: "narrow", lo: lo, hi: hi, index: -1 };
        }
        yield { op: "absent", lo: 0, hi: -1, index: -1 };
    }

    function wait(ms) {
        return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
    }

    async function play(oneStep) {
        var my = ++token;
        paused = false;
        stepping = oneStep;
        if (algorithm() === "binary") {
            values = sorted.slice();
        }
        steps = 0;
        foundIndex = -1;
        remaining = values.length;
        status = searchLabel(false);
        paint(0, values.length - 1, -1, -1);
        var gen = algorithm() === "binary" ? binary(values, target()) : linear(values, target());
        for (;;) {
            if (my !== token) {
                return;
            }
            while (paused && my === token) {
                await wait(40);
            }
            var next = gen.next();
            if (next.done) {
                break;
            }
            var step = next.value;
            if (step.op === "check") {
                steps += 1;
            }
            if (step.op === "found") {
                foundIndex = step.index;
                status = values[step.index] === target() ? "Found" : "Check failed";
            } else if (step.op === "absent") {
                foundIndex = -1;
                status = "Not found";
            } else {
                remaining = step.hi >= step.lo ? step.hi - step.lo + 1 : 0;
                status = searchLabel(false);
            }
            paint(step.lo, step.hi, step.index, foundIndex);
            if (status === "Found" || status === "Not found") {
                announce();
                if (window.StemLab.say) {
                    if (status === "Found") {
                        window.StemLab.say("Found " + target() + " in " + checks(steps) + ", out of " + values.length + " cells. A dictionary works like this: open the middle, then throw half away.", true);
                        window.StemLab.remember("search-found", "Found without reading every cell", "Binary search found " + target() + " in " + checks(steps) + " out of " + values.length + ".");
                        window.StemLab.note("Found", target() + " in " + checks(steps) + " of " + values.length + " cells", {
                            algorithm: algorithm(),
                            size: values.length,
                            steps: steps,
                            status: status
                        });
                    } else {
                        window.StemLab.say("Not in the row. The search still had to prove every remaining cell was wrong.", true);
                        window.StemLab.note("Not found", target() + " is absent after " + checks(steps) + " of " + values.length + " cells.", {
                            algorithm: algorithm(),
                            size: values.length,
                            steps: steps,
                            status: status
                        });
                    }
                }
                return;
            }
            if (stepping) {
                paused = true;
                status = searchLabel(true);
                publish();
                stepping = false;
            } else {
                await wait(Math.max(16, 560 - speed() * 5));
            }
        }
    }

    function searchLabel(pausedNow) {
        var word = pausedNow ? "Paused" : "Searching";
        if (remaining <= 0) {
            return word;
        }
        return word + " · " + remaining + " left";
    }

    function barAt(offsetX) {
        var width = canvas.getBoundingClientRect().width;
        var count = values.length;
        var gap = count > 36 ? 2 : 5;
        var barW = Math.max(2, (width - 28 - gap * Math.max(0, count - 1)) / Math.max(1, count));
        var x = offsetX - 16;
        if (x < 0) {
            return -1;
        }
        var index = Math.floor(x / (barW + gap));
        if (index < 0 || index >= count) {
            return -1;
        }
        if (x - index * (barW + gap) > barW) {
            return -1;
        }
        return index;
    }

    window.StemLab.registerLab({
        id: "search",
        boot: function () {
            canvas = document.getElementById("stage");
            document.getElementById("algorithm").addEventListener("change", function () {
                token += 1;
                displayOrder();
                steps = 0;
                status = "Ready";
                foundIndex = -1;
                paint(0, values.length - 1, -1, -1);
            });
            document.getElementById("shuffle-order").addEventListener("change", function () {
                token += 1;
                displayOrder();
                status = "Ready";
                paint(0, values.length - 1, -1, -1);
            });
            document.getElementById("target").addEventListener("input", publish);
            document.getElementById("speed").addEventListener("input", publish);
            document.getElementById("size").addEventListener("input", function () {
                token += 1;
                resetArray(size(), seeds().read());
            });
            document.getElementById("sample-seed").addEventListener("change", function () {
                token += 1;
                resetArray(size(), seeds().read());
            });
            document.getElementById("new-array").addEventListener("click", function () {
                token += 1;
                resetArray(size(), window.StemLab.freshSeed());
            });
            document.getElementById("start").addEventListener("click", function () { play(false); });
            document.getElementById("pause").addEventListener("click", function () {
                if (status === "Found" || status === "Not found" || status === "Ready") {
                    return;
                }
                paused = !paused;
                status = searchLabel(paused);
                publish();
            });
            document.getElementById("step").addEventListener("click", function () {
                if (status === "Ready" || status === "Found" || status === "Not found") {
                    play(true);
                    return;
                }
                stepping = true;
                paused = false;
            });
            window.StemLab.bindKeys({
                " ": function () {
                    if (status.indexOf("Searching") === 0 || status.indexOf("Paused") === 0) {
                        document.getElementById("pause").click();
                        return;
                    }
                    document.getElementById("start").click();
                },
                ArrowRight: function () { document.getElementById("step").click(); }
            });
            canvas.addEventListener("click", function (event) {
                var bounds = canvas.getBoundingClientRect();
                var index = barAt(event.clientX - bounds.left);
                if (index >= 0) {
                    document.getElementById("target").value = String(values[index]);
                    publish();
                }
            });
            function showMe() {
                document.getElementById("algorithm").value = "binary";
                document.getElementById("size").value = "21";
                document.getElementById("speed").value = "42";
                token += 1;
                resetArray(21, seeds().read());
                var goal = sorted[Math.floor(sorted.length / 2)] || sorted[0];
                document.getElementById("target").value = String(goal);
                publish();
                window.StemLab.say("Looking for " + goal + " in a sorted row. Each check throws away half of what is left.", true);
                play(false);
            }
            window.StemLab.armShow(showMe);
            new ResizeObserver(function () { draw(); }).observe(canvas.parentElement);
            resetArray(size());
            var opening = sorted[Math.floor(sorted.length / 2)] || sorted[0];
            if (opening) {
                document.getElementById("target").value = String(opening);
                publish();
            }
        },
        getParams: function () {
            return {
                algorithm: algorithm(),
                size: size(),
                speed: speed(),
                target: target(),
                shuffled: document.getElementById("shuffle-order").checked,
                seed: seeds().current(),
                values: values.slice()
            };
        },
        getMeta: function () {
            return { steps: steps, found: foundIndex >= 0, index: foundIndex };
        },
        applyParams: function (params) {
            var choice = params.algorithm === "linear" ? "linear" : "binary";
            document.getElementById("algorithm").value = choice;
            var box = document.getElementById("shuffle-order");
            box.checked = choice === "linear" && !!params.shuffled;
            document.getElementById("size").value = String(params.size || 21);
            document.getElementById("speed").value = String(params.speed || 55);
            if (params.target !== undefined && params.target !== null && params.target !== "") {
                document.getElementById("target").value = String(params.target);
            }
            token += 1;
            if (params.seed) {
                seeds().write(params.seed);
            }
            var incoming = Array.isArray(params.values) ? params.values.map(Number).filter(function (value) { return Number.isFinite(value); }) : [];
            if (incoming.length === size()) {
                sorted = incoming.slice().sort(function (a, b) { return a - b; });
                values = choice === "binary" || !box.checked ? sorted.slice() : incoming.slice();
                if (choice === "binary") {
                    box.checked = false;
                    box.disabled = true;
                } else {
                    box.disabled = false;
                }
                colors = values.map(function () { return IDLE; });
                steps = 0;
                status = "Ready";
                foundIndex = -1;
                windowRange = null;
                publish();
                draw();
                return;
            }
            resetArray(size(), params.seed ? seeds().read() : window.StemLab.freshSeed());
        }
    });
}());
