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

    function algorithm() { return document.getElementById("algorithm").value; }
    function size() { return Number(document.getElementById("size").value) || 28; }
    function speed() { return Number(document.getElementById("speed").value) || 70; }

    function shuffleValues(count) {
        var next = [];
        var i;
        for (i = 0; i < count; i += 1) {
            next.push(4 + Math.floor(Math.random() * 96));
        }
        values = next;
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
        status = "Sorted";
        paused = false;
        publish();
        draw();
        announce();
    }

    window.StemLab.registerLab({
        id: "sort",
        boot: function () {
            canvas = document.getElementById("stage");
            document.getElementById("start").addEventListener("click", function () {
                paused = false;
                play(false);
            });
            document.getElementById("pause").addEventListener("click", function () {
                paused = !paused;
                status = paused ? "Paused" : "Sorting";
                publish();
            });
            document.getElementById("step").addEventListener("click", function () {
                if (status === "Ready" || status === "Sorted") {
                    play(true);
                    return;
                }
                stepping = true;
                paused = false;
            });
            document.getElementById("shuffle").addEventListener("click", function () {
                token += 1;
                shuffleValues(size());
                announce();
            });
            document.getElementById("size").addEventListener("input", function () {
                token += 1;
                shuffleValues(size());
            });
            document.getElementById("speed").addEventListener("input", publish);
            new ResizeObserver(function () { draw(); }).observe(canvas.parentElement);
            shuffleValues(size());
        },
        getParams: function () {
            return { algorithm: algorithm(), size: size(), speed: speed() };
        },
        getMeta: function () {
            return { comparisons: comparisons, swaps: swaps, status: status };
        },
        applyParams: function (params) {
            document.getElementById("algorithm").value = params.algorithm || "quick";
            document.getElementById("size").value = String(params.size || 28);
            document.getElementById("speed").value = String(params.speed || 70);
            token += 1;
            shuffleValues(size());
        }
    });
}());
