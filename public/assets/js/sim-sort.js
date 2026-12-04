(function () {
    "use strict";

    var DEFAULT = "#3ec8e0";
    var COMPARE = "#ffd27a";
    var SWAP = "#ff7b93";
    var PIVOT = "#c8b8ff";
    var SORTED = "#8ee0b8";
    var canvas = null;
    var values = [];
    var colors = [];
    var comparisons = 0;
    var swaps = 0;
    var status = "Ready";
    var token = 0;
    var paused = false;
    var stepping = false;
    var source = [];
    var sample = null;

    function seeds() {
        if (!sample) {
            sample = window.StemLab.bindSeed("sample-seed", "seed-out");
        }
        return sample;
    }

    function ordered(list) {
        var i;
        for (i = 1; i < list.length; i += 1) {
            if (list[i] < list[i - 1]) {
                return false;
            }
        }
        return true;
    }

    function algorithm() { return document.getElementById("algorithm").value; }
    function size() { return Number(document.getElementById("size").value) || 28; }
    function speed() { return Number(document.getElementById("speed").value) || 70; }

    function shuffleValues(count, seed) {
        seeds().write(seed === undefined ? window.StemLab.freshSeed() : seed);
        var random = window.StemLab.mulberry32(seeds().current());
        var next = [];
        var i;
        for (i = 0; i < count; i += 1) {
            next.push(4 + Math.floor(random() * 96));
        }
        values = next;
        source = next.slice();
        colors = next.map(function () { return DEFAULT; });
        comparisons = 0;
        swaps = 0;
        status = "Ready";
        publish();
        draw();
    }

    function publish() {
        document.getElementById("size-out").textContent = String(size());
        document.getElementById("speed-out").textContent = String(speed());
        document.getElementById("stat-compare").textContent = String(comparisons);
        document.getElementById("stat-swap").textContent = String(swaps);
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
            live.textContent = status + ". Comparisons " + comparisons + ". Swaps " + swaps + ".";
        }
    }

    function draw() {
        var fit = window.StemLab.fitCanvas(canvas);
        window.StemBars.draw(fit.ctx, fit.width, fit.height, values, colors);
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

    function paint(step, sorted) {
        colors = values.map(function (_, index) {
            return sorted.indexOf(index) >= 0 ? SORTED : DEFAULT;
        });
        if (step.op === "compare") {
            colors[step.i] = COMPARE;
            colors[step.j] = COMPARE;
            comparisons += 1;
        }
        if (step.op === "swap") {
            colors[step.i] = SWAP;
            colors[step.j] = SWAP;
            swaps += 1;
        }
        if (step.pivot !== undefined && sorted.indexOf(step.pivot) < 0) {
            colors[step.pivot] = PIVOT;
        }
        publish();
        draw();
    }

    function swap(arr, i, j) {
        var tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
    }

    function* bubble(arr) {
        var n = arr.length;
        var sorted = [];
        var i;
        var j;
        for (i = 0; i < n; i += 1) {
            var swapped = false;
            for (j = 0; j < n - i - 1; j += 1) {
                yield { op: "compare", i: j, j: j + 1, sorted: sorted.slice() };
                if (arr[j] > arr[j + 1]) {
                    swap(arr, j, j + 1);
                    swapped = true;
                    yield { op: "swap", i: j, j: j + 1, sorted: sorted.slice() };
                }
            }
            sorted.push(n - 1 - i);
            yield { op: "mark", sorted: sorted.slice() };
            if (!swapped) {
                var k;
                for (k = 0; k < n - i - 1; k += 1) {
                    if (sorted.indexOf(k) < 0) {
                        sorted.push(k);
                    }
                }
                yield { op: "mark", sorted: sorted.slice() };
                return;
            }
        }
    }

    function* insertion(arr) {
        var sorted = [0];
        yield { op: "mark", sorted: sorted.slice() };
        var i;
        for (i = 1; i < arr.length; i += 1) {
            var j = i;
            while (j > 0) {
                yield { op: "compare", i: j - 1, j: j, sorted: sorted.slice() };
                if (arr[j - 1] > arr[j]) {
                    swap(arr, j - 1, j);
                    yield { op: "swap", i: j - 1, j: j, sorted: sorted.slice() };
                    j -= 1;
                } else {
                    break;
                }
            }
            var k;
            sorted = [];
            for (k = 0; k <= i; k += 1) {
                sorted.push(k);
            }
            yield { op: "mark", sorted: sorted.slice() };
        }
    }

    function* quick(arr, lo, hi, sorted) {
        if (lo > hi) {
            return;
        }
        if (lo === hi) {
            sorted.push(lo);
            yield { op: "mark", sorted: sorted.slice() };
            return;
        }
        var pivot = hi;
        var i = lo;
        var j;
        for (j = lo; j < hi; j += 1) {
            yield { op: "compare", i: j, j: pivot, pivot: pivot, sorted: sorted.slice() };
            if (arr[j] < arr[pivot]) {
                if (i !== j) {
                    swap(arr, i, j);
                    yield { op: "swap", i: i, j: j, pivot: pivot, sorted: sorted.slice() };
                }
                i += 1;
            }
        }
        if (i !== pivot) {
            swap(arr, i, pivot);
            yield { op: "swap", i: i, j: pivot, pivot: i, sorted: sorted.slice() };
        }
        sorted.push(i);
        yield { op: "mark", pivot: i, sorted: sorted.slice() };
        yield* quick(arr, lo, i - 1, sorted);
        yield* quick(arr, i + 1, hi, sorted);
    }

    function generatorFor(arr) {
        if (algorithm() === "bubble") {
            return bubble(arr);
        }
        if (algorithm() === "insertion") {
            return insertion(arr);
        }
        return quick(arr, 0, arr.length - 1, []);
    }

    function wait(ms) {
        return new Promise(function (resolve) { window.setTimeout(resolve, ms); });
    }

    async function play(oneStep) {
        var my = ++token;
        paused = false;
        stepping = oneStep;
        var arr = values.slice();
        var gen = generatorFor(arr);
        status = "Sorting";
        publish();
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
            values = arr.slice();
            paint(next.value, next.value.sorted || []);
            if (stepping) {
                paused = true;
                status = "Paused";
                publish();
                announce();
                stepping = false;
            } else {
                await wait(Math.max(12, 520 - speed() * 4.8));
            }
        }
        if (my !== token) {
            return;
        }
        colors = values.map(function () { return SORTED; });
        status = ordered(values) ? "Sorted" : "Check failed";
        paused = false;
        publish();
        draw();
        announce();
        if (status === "Sorted" && window.StemLab.say) {
            window.StemLab.say("In order. " + comparisons + " comparisons and " + swaps + " swaps. Green means a value has found its place. A phone orders a contact list by the same kind of work.", true);
            window.StemLab.remember("sort-done", "Order appeared", comparisons + " comparisons and " + swaps + " swaps put " + values.length + " values in order.");
            window.StemLab.note(algorithm() + " sorted", values.length + " values · " + comparisons + " comparisons · " + swaps + " swaps", {
                algorithm: algorithm(),
                size: values.length,
                comparisons: comparisons,
                swaps: swaps,
                status: status
            });
        }
    }

    window.StemLab.registerLab({
        id: "sort",
        boot: function () {
            canvas = document.getElementById("stage");
            document.getElementById("start").addEventListener("click", function () {
                values = source.slice();
                colors = values.map(function () { return DEFAULT; });
                comparisons = 0;
                swaps = 0;
                paused = false;
                play(false);
            });
            document.getElementById("pause").addEventListener("click", function () {
                if (status !== "Sorting" && status !== "Paused") {
                    return;
                }
                paused = !paused;
                status = paused ? "Paused" : "Sorting";
                publish();
            });
            document.getElementById("step").addEventListener("click", function () {
                if (status === "Ready" || status === "Sorted" || status.indexOf("Value ") === 0) {
                    play(true);
                    return;
                }
                stepping = true;
                paused = false;
            });
            document.getElementById("shuffle").addEventListener("click", function () {
                token += 1;
                shuffleValues(size(), window.StemLab.freshSeed());
                announce();
            });
            document.getElementById("sample-seed").addEventListener("change", function () {
                token += 1;
                shuffleValues(size(), seeds().read());
                announce();
            });
            document.getElementById("size").addEventListener("input", function () {
                token += 1;
                shuffleValues(size(), seeds().read());
            });
            document.getElementById("speed").addEventListener("input", publish);
            document.getElementById("algorithm").addEventListener("change", function () {
                token += 1;
                colors = values.map(function () { return DEFAULT; });
                comparisons = 0;
                swaps = 0;
                paused = false;
                status = "Ready";
                source = values.slice();
                publish();
                draw();
            });
            canvas.addEventListener("click", function (event) {
                if (status === "Sorting") {
                    return;
                }
                var bounds = canvas.getBoundingClientRect();
                var index = barAt(event.clientX - bounds.left);
                if (index < 0) {
                    return;
                }
                status = "Value " + values[index];
                publish();
                announce();
            });
            window.StemLab.bindKeys({
                " ": function () {
                    if (status === "Sorting" || status === "Paused") {
                        document.getElementById("pause").click();
                        return;
                    }
                    document.getElementById("start").click();
                },
                ArrowRight: function () { document.getElementById("step").click(); }
            });
            function showMe() {
                document.getElementById("algorithm").value = "quick";
                document.getElementById("size").value = "14";
                document.getElementById("speed").value = "100";
                token += 1;
                shuffleValues(14, seeds().read());
                window.StemLab.say("Each bar is a number. Amber is a comparison, rose is a swap, and green has found its place.", true);
                play(false);
            }
            window.StemLab.armShow(showMe);
            new ResizeObserver(function () { draw(); }).observe(canvas.parentElement);
            shuffleValues(size(), seeds().read());
        },
        getParams: function () {
            return {
                algorithm: algorithm(),
                size: size(),
                speed: speed(),
                seed: seeds().current(),
                values: source.slice(),
                arranged: values.slice()
            };
        },
        getMeta: function () {
            return { comparisons: comparisons, swaps: swaps, status: status };
        },
        applyParams: function (params) {
            var choice = params.algorithm === "bubble" || params.algorithm === "insertion" || params.algorithm === "quick" ? params.algorithm : "quick";
            document.getElementById("algorithm").value = choice;
            document.getElementById("size").value = String(params.size || 28);
            document.getElementById("speed").value = String(params.speed || 70);
            token += 1;
            if (params.seed) {
                seeds().write(params.seed);
            }
            var incoming = Array.isArray(params.values) ? params.values.map(Number).filter(function (value) { return Number.isFinite(value); }) : [];
            if (incoming.length === size()) {
                values = incoming.slice();
                source = incoming.slice();
                colors = values.map(function () { return DEFAULT; });
                comparisons = 0;
                swaps = 0;
                paused = false;
                status = "Ready";
                publish();
                draw();
                return;
            }
            shuffleValues(size(), params.seed ? seeds().read() : window.StemLab.freshSeed());
        }
    });
}());
