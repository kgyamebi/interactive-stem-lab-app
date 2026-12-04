(function () {
    "use strict";

    var dialog = document.getElementById("replay");
    var canvas = document.getElementById("replay-stage");
    var caption = document.getElementById("replay-caption");
    var close = document.getElementById("replay-close");
    if (!dialog || !canvas) {
        return;
    }

    function number(button, name) {
        var value = Number(button.getAttribute(name));
        return Number.isFinite(value) ? value : 0;
    }

    function draw(button) {
        var fit = window.StemLab && window.StemLab.fitCanvas ? window.StemLab.fitCanvas(canvas) : null;
        var ctx = fit ? fit.ctx : canvas.getContext("2d");
        var width = fit ? fit.width : canvas.width;
        var height = fit ? fit.height : canvas.height;
        if (!ctx) {
            return;
        }
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#101014";
        ctx.fillRect(0, 0, width, height);
        var kind = button.getAttribute("data-replay") || "";
        var result = number(button, "data-result");
        var prediction = button.getAttribute("data-prediction");
        var predicted = prediction === "" ? null : Number(prediction);
        var bandMin = button.getAttribute("data-min");
        var bandMax = button.getAttribute("data-max");
        var low = bandMin === "" || bandMin === null ? null : Number(bandMin);
        var high = bandMax === "" || bandMax === null ? null : Number(bandMax);
        var unit = button.getAttribute("data-unit") || "";
        var name = button.getAttribute("data-student") || "Student";
        var flight = null;
        if ((kind === "projectile" || kind === "slope") && window.StemLab && window.StemLab.flight) {
            flight = window.StemLab.flight({
                kind: kind,
                angle: number(button, "data-angle"),
                velocity: number(button, "data-velocity"),
                gravity: number(button, "data-gravity"),
                incline: number(button, "data-incline")
            });
        }
        var span = Math.max(result, predicted || 0, flight ? flight.range : 0, Number.isFinite(high) ? high : 0, 1);
        function axisX(value) {
            return 48 + (value / span) * (width - 96);
        }
        if (Number.isFinite(low) && Number.isFinite(high)) {
            var bandStart = axisX(low);
            var bandEnd = axisX(high);
            ctx.fillStyle = "rgba(142, 224, 184, 0.16)";
            ctx.fillRect(Math.min(bandStart, bandEnd), 16, Math.abs(bandEnd - bandStart), height - 52);
        }
        ctx.strokeStyle = "#3f3f46";
        ctx.beginPath();
        ctx.moveTo(48, height - 36);
        ctx.lineTo(width - 32, height - 36);
        ctx.stroke();
        if (flight && flight.points.length) {
            var ceiling = 1;
            flight.points.forEach(function (point) {
                ceiling = Math.max(ceiling, point[1]);
            });
            ctx.strokeStyle = "#ffd27a";
            ctx.lineWidth = 3;
            ctx.beginPath();
            flight.points.forEach(function (point, step) {
                var x = axisX(point[0]);
                var y = height - 36 - (Math.max(point[1], 0) / ceiling) * (height - 72);
                if (step === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            ctx.stroke();
        }
        function mark(value, color, dash) {
            if (!Number.isFinite(value)) {
                return;
            }
            var x = axisX(value);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.setLineDash(dash ? [5, 4] : []);
            ctx.beginPath();
            ctx.moveTo(x, 24);
            ctx.lineTo(x, height - 28);
            ctx.stroke();
            ctx.setLineDash([]);
        }
        mark(result, "#8ee0b8", false);
        if (predicted !== null && Number.isFinite(predicted)) {
            mark(predicted, "#c8b8ff", true);
        }
        if (caption) {
            var landing = flight ? " · arc lands at " + flight.range.toFixed(6) : "";
            caption.textContent = name + " · result " + result.toFixed(6) + (unit ? " " + unit : "") + (predicted !== null && Number.isFinite(predicted) ? " · prediction " + predicted.toFixed(6) : "") + landing;
        }
    }

    document.querySelectorAll("tr.is-replay").forEach(function (row) {
        row.addEventListener("click", function (event) {
            if (event.target.closest("form")) {
                return;
            }
            dialog.hidden = false;
            draw(row);
        });
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            dialog.hidden = true;
        }
    });
    if (close) {
        close.addEventListener("click", function () {
            dialog.hidden = true;
        });
    }
    dialog.addEventListener("click", function (event) {
        if (event.target === dialog) {
            dialog.hidden = true;
        }
    });
}());
