(function () {
    "use strict";

    var labs = {};
    var toastTimer = 0;
    var StemLab = window.StemLab = window.StemLab || {};

    StemLab.registerLab = function (definition) {
        labs[definition.id] = definition;
    };

    StemLab.toast = function (message) {
        var el = document.getElementById("toast");
        if (!el) {
            return;
        }
        el.textContent = message;
        el.hidden = false;
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            el.hidden = true;
        }, 3800);
    };

    StemLab.reducedMotion = function () {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    };

    StemLab.fitCanvas = function (canvas) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var rect = canvas.getBoundingClientRect();
        var width = Math.max(320, rect.width || canvas.clientWidth || 320);
        var height = Math.max(180, rect.height || canvas.clientHeight || 180);
        var bufferW = Math.round(width * dpr);
        var bufferH = Math.round(height * dpr);
        if (canvas.width !== bufferW || canvas.height !== bufferH) {
            canvas.width = bufferW;
            canvas.height = bufferH;
        }
        var ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, width, height);
        return { ctx: ctx, width: width, height: height };
    };

    StemLab.animate = function (tick) {
        var raf = 0;
        var last = 0;
        var running = false;
        function frame(now) {
            raf = window.requestAnimationFrame(frame);
            var dt = Math.min(0.033, (now - last) / 1000);
            last = now;
            tick(dt);
        }
        return {
            start: function () {
                if (running) {
                    return;
                }
                running = true;
                last = window.performance.now();
                raf = window.requestAnimationFrame(frame);
            },
            stop: function () {
                running = false;
                window.cancelAnimationFrame(raf);
            },
            running: function () {
                return running;
            }
        };
    };

    function token() {
        var meta = document.querySelector('meta[name="csrf-token"]');
        return meta ? meta.getAttribute("content") || "" : "";
    }

    StemLab.api = function (url, opts) {
        var options = opts || {};
        var headers = {
            Accept: "application/json",
            "X-CSRF-Token": token()
        };
        var body = options.body || null;
        if (options.json) {
            headers["Content-Type"] = "application/json";
            body = JSON.stringify(options.json);
        }
        return window.fetch(url, {
            method: options.method || "GET",
            headers: headers,
            body: body,
            credentials: "same-origin"
        }).then(function (response) {
            return response.json().catch(function () {
                return {};
            }).then(function (data) {
                if (!response.ok) {
                    var message = data.error && data.error.message ? data.error.message : "The request failed.";
                    var error = new Error(message);
                    error.status = response.status;
                    throw error;
                }
                return data;
            });
        });
    };

    function bindPersistence(lab) {
        if (document.body.dataset.auth !== "1") {
            return;
        }
        var name = document.getElementById("preset-name");
        var list = document.getElementById("preset-list");
        var save = document.getElementById("save-preset");
        var log = document.getElementById("log-run");

        function renderList(presets) {
            if (!list) {
                return;
            }
            list.replaceChildren();
            if (!presets.length) {
                var empty = document.createElement("li");
                empty.textContent = "No presets for this lab yet.";
                list.appendChild(empty);
                return;
            }
            presets.forEach(function (preset) {
                var item = document.createElement("li");
                var load = document.createElement("button");
                load.type = "button";
                load.className = "linkish";
                load.textContent = preset.name;
                load.addEventListener("click", function () {
                    lab.applyParams(preset.params || {});
                    StemLab.toast("Loaded " + preset.name + ".");
                });
                var remove = document.createElement("button");
                remove.type = "button";
                remove.className = "linkish";
                remove.textContent = "Delete";
                remove.addEventListener("click", function () {
                    StemLab.api("/api/presets.php", {
                        method: "POST",
                        json: { action: "delete", id: preset.id }
                    }).then(function () {
                        StemLab.toast("Preset deleted.");
                        return loadList();
                    }).catch(function (error) {
                        StemLab.toast(error.message);
                    });
                });
                item.appendChild(load);
                item.appendChild(remove);
                list.appendChild(item);
            });
        }

        function loadList() {
            return StemLab.api("/api/presets.php?simulation=" + encodeURIComponent(lab.id)).then(function (data) {
                renderList(data.presets || []);
            }).catch(function (error) {
                StemLab.toast(error.message);
            });
        }

        if (save) {
            save.addEventListener("click", function () {
                StemLab.api("/api/presets.php", {
                    method: "POST",
                    json: {
                        action: "create",
                        simulation: lab.id,
                        name: name ? name.value : "",
                        params: lab.getParams()
                    }
                }).then(function () {
                    if (name) {
                        name.value = "";
                    }
                    StemLab.toast("Preset saved.");
                    return loadList();
                }).catch(function (error) {
                    StemLab.toast(error.message);
                });
            });
        }
        if (log) {
            log.addEventListener("click", function () {
                StemLab.api("/api/runs.php", {
                    method: "POST",
                    json: {
                        simulation: lab.id,
                        params: lab.getParams(),
                        meta: lab.getMeta ? lab.getMeta() : {}
                    }
                }).then(function (data) {
                    var results = data.run && data.run.results ? data.run.results : {};
                    StemLab.toast("Run logged.");
                    if (lab.onLogged) {
                        lab.onLogged(results);
                    }
                }).catch(function (error) {
                    StemLab.toast(error.message);
                });
            });
        }
        loadList();
    }

    function bindConsent() {
        var form = document.getElementById("consent-form");
        if (!form) {
            return;
        }
        form.addEventListener("submit", function (event) {
            if (!window.fetch) {
                return;
            }
            event.preventDefault();
            var data = new FormData(form);
            if (event.submitter && event.submitter.name) {
                data.set(event.submitter.name, event.submitter.value);
            }
            StemLab.api("/api/consent.php", { method: "POST", body: data }).then(function () {
                var banner = document.getElementById("consent");
                if (banner) {
                    banner.remove();
                }
                StemLab.toast("Consent saved.");
            }).catch(function () {
                form.submit();
            });
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll("time[datetime]").forEach(function (node) {
            var date = new Date(node.getAttribute("datetime"));
            if (!Number.isNaN(date.getTime())) {
                node.textContent = new Intl.DateTimeFormat(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short"
                }).format(date);
            }
        });
        bindConsent();
        var id = document.body.dataset.lab;
        if (id && labs[id]) {
            labs[id].boot();
            bindPersistence(labs[id]);
        }
    });
}());
