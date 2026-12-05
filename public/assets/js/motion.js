(function () {
    "use strict";

    if (window.StemLab && StemLab.reducedMotion ? StemLab.reducedMotion() : window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    document.querySelectorAll(".readouts dd").forEach(function (node) {
        var last = node.textContent;
        var observer = new MutationObserver(function () {
            if (node.textContent === last) {
                return;
            }
            last = node.textContent;
            node.classList.remove("is-tick");
            window.requestAnimationFrame(function () {
                node.classList.add("is-tick");
            });
        });
        observer.observe(node, { childList: true, characterData: true, subtree: true });
    });
}());
