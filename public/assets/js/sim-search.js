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
    var foundIndex = -1;
    var windowRange = null;
    var token = 0;
    var paused = false;
    var stepping = false;

    function algorithm() { return document.getElementById("algorithm").value; }
    function size() { return Number(document.getElementById("size").value) || 21; }
    function speed() { return Number(document.getElementById("speed").value) || 55; }
    function target() { return Number(document.getElementById("target").value) || 0; }

    function makeSorted(count) {
        var pool = [];
        var i;
        for (i = 1; i <= count * 3; i += 1) {
            pool.push(i);
        }
        for (i = pool.length - 1; i > 0; i -= 1) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = pool[i];
            pool[i] = pool[j];
            pool[j] = tmp;
        }
        return pool.slice(0, count).sort(function (a, b) { return a - b; });
    }

    function resetArray(count) {
        sorted = makeSorted(count);
        values = sorted.slice();
        colors = values.map(function () { return IDLE; });
        steps = 0;
        status = "Ready";
        foundIndex = -1;
        windowRange = null;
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
            var i;
            for (i = values.length - 1; i > 0; i -= 1) {
                var j = Math.floor(Math.random() * (i + 1));
                var tmp = values[i];
                values[i] = values[j];
                values[j] = tmp;
            }
        }
    }

    function publish() {
        document.getElementById("size-out").textContent = String(size());
        document.getElementById("speed-out").textContent = String(speed());
        document.getElementById("stat-steps").textContent = String(steps);
        document.getElementById("stat-target").textContent = String(target());
        document.getElementById("stat-status").textContent = status;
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
        status = "Searching";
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
                status = "Found";
            } else if (step.op === "absent") {
                foundIndex = -1;
                status = "Not found";
            }
            paint(step.lo, step.hi, step.index, foundIndex);
            if (status === "Found" || status === "Not found") {
                announce();
                return;
            }
            if (stepping) {
                paused = true;
                status = "Paused";
                publish();
                stepping = false;
            } else {
                await wait(Math.max(16, 560 - speed() * 5));
            }
        }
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
                resetArray(size());
            });
            document.getElementById("new-array").addEventListener("click", function () {
                token += 1;
                resetArray(size());
            });
            document.getElementById("start").addEventListener("click", function () { play(false); });
            document.getElementById("pause").addEventListener("click", function () {
                paused = !paused;
                status = paused ? "Paused" : "Searching";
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
            canvas.addEventListener("click", function (event) {
                var index = barAt(event.offsetX);
                if (index >= 0) {
                    document.getElementById("target").value = String(values[index]);
                    publish();
                }
            });
            new ResizeObserver(function () { draw(); }).observe(canvas.parentElement);
            resetArray(size());
            document.getElementById("shuffle-order").disabled = true;
        },
        getParams: function () {
            return { algorithm: algorithm(), size: size(), speed: speed(), target: target() };
        },
        getMeta: function () {
            return { steps: steps, found: foundIndex >= 0, index: foundIndex };
        },
        applyParams: function (params) {
            document.getElementById("algorithm").value = params.algorithm || "binary";
            document.getElementById("size").value = String(params.size || 21);
            document.getElementById("speed").value = String(params.speed || 55);
            document.getElementById("target").value = String(params.target || 0);
            token += 1;
            resetArray(size());
        }
    });
}());
