(function () {
    "use strict";

    if (!(window.StemLab && StemLab.reducedMotion ? StemLab.reducedMotion() : window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        document.querySelectorAll(".proof strong").forEach(function (node) {
            var target = Number(node.textContent);
            if (!Number.isFinite(target) || target <= 0) {
                return;
            }
            var started = performance.now();
            node.textContent = "0";
            function tick(now) {
                var progress = Math.min(1, (now - started) / 1100);
                var eased = 1 - Math.pow(1 - progress, 3);
                node.textContent = String(Math.round(target * eased));
                if (progress < 1) {
                    window.requestAnimationFrame(tick);
                }
            }
            window.requestAnimationFrame(tick);
        });
    }

    var input = document.getElementById("lab-filter");
    var links = Array.prototype.slice.call(document.querySelectorAll(".launcher-list a"));
    if (!input || links.length === 0) {
        return;
    }

    var empty = document.getElementById("lab-empty");

    function applyFilter() {
        var query = input.value.trim().toLowerCase();
        var shown = 0;
        links.forEach(function (link) {
            var hay = (link.getAttribute("data-hay") || "").toLowerCase();
            var hide = query !== "" && hay.indexOf(query) === -1;
            link.parentElement.hidden = hide;
            if (!hide) {
                shown += 1;
            }
        });
        if (empty) {
            empty.hidden = shown !== 0;
        }
    }

    input.addEventListener("input", applyFilter);
    input.addEventListener("keydown", function (event) {
        if (event.key !== "Enter") {
            return;
        }
        var visible = links.filter(function (link) {
            return !link.parentElement.hidden;
        });
        if (visible[0]) {
            window.location.href = visible[0].href;
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.metaKey || event.ctrlKey || event.altKey) {
            return;
        }
        var active = document.activeElement;
        var typing = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT" || active.isContentEditable);
        if (event.key === "/" && !typing) {
            event.preventDefault();
            input.focus();
            return;
        }
        if (typing) {
            return;
        }
        var index = Number(event.key);
        if (index < 1 || index > links.length) {
            return;
        }
        var link = document.querySelector('.launcher-list a[data-index="' + index + '"]');
        if (!link || link.parentElement.hidden) {
            return;
        }
        event.preventDefault();
        window.location.href = link.href;
    });
}());
