(function () {
    "use strict";

    var room = document.getElementById("room");
    if (!room) {
        return;
    }
    var code = room.getAttribute("data-code") || "";
    var rows = document.getElementById("room-rows");
    var task = document.getElementById("room-task");
    var summary = document.getElementById("room-summary");
    var updated = document.getElementById("room-updated");
    if (!code || !rows) {
        return;
    }

    function cell(text) {
        var td = document.createElement("td");
        td.textContent = text;
        return td;
    }

    function figure(value) {
        if (value === null || value === undefined || Number.isNaN(Number(value))) {
            return "—";
        }
        return Number(value).toFixed(6);
    }

    function withUnit(value, unit) {
        var text = figure(value);
        return text === "—" || !unit ? text : text + " " + unit;
    }

    function paint(data) {
        if (task && data.assignment) {
            task.textContent = data.assignment.title + (data.assignment.brief ? " · " + data.assignment.brief : "");
        }
        var list = data.rows || [];
        var inside = 0;
        var closest = [];
        list.forEach(function (row) {
            if (row.verdict === "pass") {
                inside += 1;
            }
            if (row.closest) {
                closest.push(row.name);
            }
        });
        var unit = data.assignment && data.assignment.unit ? data.assignment.unit : "";
        var band = "";
        if (data.assignment && (data.assignment.min !== null && data.assignment.min !== undefined || data.assignment.max !== null && data.assignment.max !== undefined)) {
            band = " · band " + figure(data.assignment.min) + " to " + figure(data.assignment.max) + (unit ? " " + unit : "");
        }
        var paused = data.paused ? "Paused. " : "";
        var aliases = data.anonymize ? " Names on this board are aliases." : "";
        if (summary) {
            summary.textContent = list.length
                ? paused + list.length + " handed in · " + inside + " inside the band" + band + (closest.length ? " · closest " + closest.join(", ") : "") + aliases
                : paused + "Waiting for the first hand-in." + aliases;
        }
        drawStage(list, data.assignment || null);
        rows.textContent = "";
        if (!list.length) {
            var empty = document.createElement("tr");
            var td = cell("Waiting for the first hand-in.");
            td.colSpan = 5;
            empty.appendChild(td);
            rows.appendChild(empty);
        } else {
            list.forEach(function (row) {
                var tr = document.createElement("tr");
                if (row.closest) {
                    tr.className = "is-closest";
                }
                var name = cell(row.name + (row.closest ? " · closest" : ""));
                name.className = "room-name";
                tr.appendChild(name);
                tr.appendChild(cell(withUnit(row.prediction, unit)));
                tr.appendChild(cell(withUnit(row.result, unit)));
                tr.appendChild(cell(withUnit(row.residual, unit)));
                var verdict = cell(row.verdict || "");
                if (row.verdict === "pass" || row.verdict === "watch" || row.verdict === "in") {
                    verdict.className = "verdict-" + row.verdict;
                }
                tr.appendChild(verdict);
                rows.appendChild(tr);
            });
        }
        if (updated) {
            updated.textContent = "Updated " + new Date().toLocaleTimeString();
        }
    }

    function axisX(value, span, width) {
        return 48 + (value / span) * (width - 96);
    }

    function drawStage(list, assignment) {
        var canvas = document.getElementById("room-stage");
        if (!canvas || !window.StemLab || !window.StemLab.fitCanvas || !window.StemLab.flight) {
            return;
        }
        var fit = window.StemLab.fitCanvas(canvas);
        var ctx = fit.ctx;
        var width = fit.width;
        var height = fit.height;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#101014";
        ctx.fillRect(0, 0, width, height);
        var marks = [1];
        list.forEach(function (row) {
            if (Number.isFinite(Number(row.result))) {
                marks.push(Number(row.result));
            }
            if (Number.isFinite(Number(row.prediction))) {
                marks.push(Number(row.prediction));
            }
        });
        if (assignment && Number.isFinite(Number(assignment.max))) {
            marks.push(Number(assignment.max));
        }
        if (assignment && Number.isFinite(Number(assignment.min))) {
            marks.push(Number(assignment.min));
        }
        var span = Math.max.apply(null, marks);
        var colors = ["#ffd27a", "#8ee0b8", "#c8b8ff", "#ffb4c0", "#9fd4ff"];
        if (assignment && Number.isFinite(Number(assignment.min)) && Number.isFinite(Number(assignment.max))) {
            var bandStart = axisX(Number(assignment.min), span, width);
            var bandEnd = axisX(Number(assignment.max), span, width);
            ctx.fillStyle = "rgba(142, 224, 184, 0.14)";
            ctx.fillRect(Math.min(bandStart, bandEnd), 16, Math.abs(bandEnd - bandStart), height - 52);
        }
        ctx.strokeStyle = "#3f3f46";
        ctx.beginPath();
        ctx.moveTo(48, height - 36);
        ctx.lineTo(width - 32, height - 36);
        ctx.stroke();
        var ceiling = 1;
        list.forEach(function (row) {
            var path = row.path || {};
            if ((path.kind !== "projectile" && path.kind !== "slope") || !(path.velocity > 0)) {
                return;
            }
            window.StemLab.flight(path).points.forEach(function (point) {
                ceiling = Math.max(ceiling, point[1]);
            });
        });
        list.forEach(function (row, index) {
            var path = row.path || {};
            var color = colors[index % colors.length];
            if ((path.kind === "projectile" || path.kind === "slope") && path.velocity > 0) {
                var points = window.StemLab.flight(path).points;
                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.setLineDash([]);
                ctx.beginPath();
                points.forEach(function (point, step) {
                    var x = axisX(point[0], span, width);
                    var y = height - 36 - (Math.max(point[1], 0) / ceiling) * (height - 72);
                    if (step === 0) {
                        ctx.moveTo(x, y);
                    } else {
                        ctx.lineTo(x, y);
                    }
                });
                ctx.stroke();
            }
            function tick(value, dash) {
                if (!Number.isFinite(Number(value))) {
                    return;
                }
                var x = axisX(Number(value), span, width);
                ctx.strokeStyle = color;
                ctx.lineWidth = dash ? 1.5 : 2;
                ctx.setLineDash(dash ? [5, 4] : []);
                ctx.beginPath();
                ctx.moveTo(x, 18);
                ctx.lineTo(x, height - 28);
                ctx.stroke();
                ctx.setLineDash([]);
            }
            tick(row.prediction, true);
            tick(row.result, false);
            if (row.name && Number.isFinite(Number(row.result))) {
                ctx.fillStyle = color;
                ctx.font = "600 13px \"IBM Plex Sans\", sans-serif";
                ctx.fillText(String(row.name), axisX(Number(row.result), span, width) + 6, 28 + (index % 4) * 16);
            }
        });
    }

    function pull() {
        if (document.hidden) {
            return;
        }
        window.fetch("/api/class.php?board=" + encodeURIComponent(code), {
            headers: { Accept: "application/json" },
            credentials: "same-origin"
        }).then(function (response) {
            if (!response.ok) {
                return null;
            }
            return response.json();
        }).then(function (data) {
            if (data) {
                paint(data);
            }
        }).catch(function () {
            return null;
        });
    }

    pull();
    window.setInterval(pull, 3000);
}());
