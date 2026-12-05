(function () {
    "use strict";

    var labs = {};
    var toastTimer = 0;
    var StemLab = window.StemLab = window.StemLab || {};

    (function rememberDoor() {
        var door = "course";
        try {
            if (localStorage.getItem("stem_lab_door") === "play") {
                door = "play";
            }
        } catch (error) {
            door = "course";
        }
        if (document.body) {
            document.body.classList.toggle("door-play", door === "play");
            document.body.classList.toggle("door-course", door !== "play");
            var sealed = false;
            try {
                var saved = JSON.parse(sessionStorage.getItem("stem_lab_seal") || "{}");
                var row = saved[document.body.dataset.lab || ""];
                sealed = !!(row && Number.isFinite(Number(row.prediction)));
            } catch (error) {
                sealed = false;
            }
            document.body.classList.toggle("await-seal", door === "course" && !!document.body.dataset.lab && !sealed);
        }
    }());

    StemLab.mulberry32 = function (seed) {
        var state = seed >>> 0;
        return function () {
            state = state + 0x6D2B79F5 | 0;
            var mixed = Math.imul(state ^ state >>> 15, 1 | state);
            mixed = mixed + Math.imul(mixed ^ mixed >>> 7, 61 | mixed) ^ mixed;
            return ((mixed ^ mixed >>> 14) >>> 0) / 4294967296;
        };
    };

    StemLab.flight = function (path) {
        var spec = path || {};
        var kind = spec.kind === "slope" ? "slope" : "projectile";
        var angle = (Number(spec.angle) || 0) * Math.PI / 180;
        var velocity = Number(spec.velocity) || 0;
        var gravity = Number(spec.gravity) > 0 ? Number(spec.gravity) : 9.80665;
        var incline = kind === "slope" ? (Number(spec.incline) || 0) * Math.PI / 180 : 0;
        var vx = velocity * Math.cos(angle);
        var vy = velocity * Math.sin(angle);
        var lift = kind === "slope" ? vy - vx * Math.tan(incline) : vy;
        var time = lift > 0 ? (2 * lift) / gravity : 0;
        var horizontal = Math.max(0, vx * time);
        var cosine = Math.cos(incline);
        var range = kind === "slope" && Math.abs(cosine) > 1e-9 ? Math.max(0, horizontal / cosine) : horizontal;
        var points = [];
        var step;
        for (step = 0; step <= 48; step += 1) {
            var t = time * (step / 48);
            var x = vx * t;
            var y = vy * t - 0.5 * gravity * t * t;
            if (kind === "slope") {
                points.push([Math.abs(cosine) > 1e-9 ? x / cosine : x, y - x * Math.tan(incline)]);
            } else {
                points.push([x, y]);
            }
        }
        return { kind: kind, time: time, range: range, points: points };
    };

    StemLab.freshSeed = function () {
        if (window.crypto && window.crypto.getRandomValues) {
            var buffer = new Uint32Array(1);
            window.crypto.getRandomValues(buffer);
            return buffer[0] || 1;
        }
        return (Math.floor(Math.random() * 4294967295) + 1) >>> 0;
    };

    StemLab.bindSeed = function (inputId, outputId) {
        var seed = 1;
        function normalize(value) {
            var number = Math.floor(Number(value));
            if (!Number.isFinite(number) || number < 1 || number > 4294967295) {
                return seed;
            }
            return number >>> 0;
        }
        return {
            read: function () {
                var field = document.getElementById(inputId);
                return field ? normalize(field.value) : seed;
            },
            write: function (next) {
                seed = normalize(next);
                var field = document.getElementById(inputId);
                var output = document.getElementById(outputId);
                if (field && document.activeElement !== field) {
                    field.value = String(seed);
                }
                if (output) {
                    output.textContent = String(seed);
                }
                return seed;
            },
            current: function () {
                return seed;
            }
        };
    };

    StemLab.registerLab = function (definition) {
        var boot = definition.boot;
        definition.boot = function () {
            boot();
            StemLab.openSavedPreset(definition);
            StemLab.applySetup(definition);
        };
        labs[definition.id] = definition;
    };

    StemLab.bindKeys = function (actions) {
        document.addEventListener("keydown", function (event) {
            if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) {
                return;
            }
            var tour = document.querySelector(".tour");
            if (tour && !tour.hidden) {
                return;
            }
            var active = document.activeElement;
            var tag = active ? active.tagName : "";
            var range = tag === "INPUT" && active.type === "range";
            if (tag === "TEXTAREA" || tag === "SELECT" || (active && active.isContentEditable)) {
                return;
            }
            if (tag === "INPUT" && !range) {
                return;
            }
            if (tag === "BUTTON") {
                return;
            }
            var action = actions[event.key] || actions[String(event.key).toLowerCase()];
            if (!action || (range && event.key !== " " && event.key.toLowerCase() !== "r")) {
                return;
            }
            event.preventDefault();
            action();
        });
    };

    StemLab.openSavedPreset = function (lab) {
        var raw = null;
        try {
            raw = sessionStorage.getItem("stem-open-preset");
        } catch (error) {
            return;
        }
        if (!raw) {
            return;
        }
        sessionStorage.removeItem("stem-open-preset");
        try {
            var saved = JSON.parse(raw);
            if (saved && saved.simulation === lab.id && saved.params && typeof lab.applyParams === "function") {
                lab.applyParams(saved.params);
            }
        } catch (error) {
            return;
        }
    };

    StemLab.applySetup = function (lab) {
        if (!lab || typeof lab.applyParams !== "function") {
            return;
        }
        if (new URLSearchParams(window.location.search).get("demo") === "1") {
            return;
        }
        var raw = new URLSearchParams(window.location.search).get("setup");
        if (!raw) {
            return;
        }
        try {
            lab.applyParams(JSON.parse(raw));
            StemLab.toast("Setup restored from the link.");
        } catch (error) {
            return;
        }
    };

    StemLab.currentLab = function () {
        var id = document.body.dataset.lab || "";
        return labs[id] || null;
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
        try {
            var saved = JSON.parse(window.localStorage.getItem("stem_lab_access") || "{}");
            if (saved.motion === "reduce") {
                return true;
            }
            if (saved.motion === "allow") {
                return false;
            }
        } catch (error) {
            return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        }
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

    function consentChoice() {
        try {
            return localStorage.getItem("stem_lab_consent") || "";
        } catch (error) {
            return "";
        }
    }

    function rememberConsent(choice) {
        try {
            localStorage.setItem("stem_lab_consent", choice);
        } catch (error) {
            return;
        }
    }

    function closeConsent() {
        var banner = document.getElementById("consent");
        if (banner) {
            banner.remove();
        }
    }

    function bindConsent() {
        var form = document.getElementById("consent-form");
        if (!form) {
            return;
        }
        if (consentChoice()) {
            closeConsent();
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
            var choice = String(data.get("choice") || "");
            var action = form.getAttribute("action") || "";
            StemLab.api("/api/consent.php", { method: "POST", body: data }).then(function () {
                rememberConsent(choice);
                closeConsent();
                StemLab.toast("Consent saved.");
            }).catch(function (error) {
                var status = error && error.status;
                if (status === 422) {
                    StemLab.toast(error.message);
                    return;
                }
                if (status === 404 || status === 405 || action.indexOf("consent.php") === -1) {
                    rememberConsent(choice);
                    closeConsent();
                    StemLab.toast("Saved in this browser.");
                    return;
                }
                form.submit();
            });
        });
    }

    function bindStaticPosts() {
        document.querySelectorAll("form[method='post']").forEach(function (form) {
            var action = form.getAttribute("action") || "";
            if (action.indexOf(".html") === -1) {
                return;
            }
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                if (form.id === "consent-form") {
                    return;
                }
                StemLab.toast("Accounts and class marks stay on the PHP laboratory. This copy runs in the browser.");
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
        bindStaticPosts();
        document.querySelectorAll("[data-open-preset]").forEach(function (link) {
            link.addEventListener("click", function () {
                try {
                    sessionStorage.setItem("stem-open-preset", link.getAttribute("data-open-preset") || "");
                } catch (error) {
                    return;
                }
            });
        });
        var id = document.body.dataset.lab;
        if (id && labs[id]) {
            labs[id].boot();
            bindPersistence(labs[id]);
        }
        bindDoor();
        bindOffline();
        bindCopy();
        bindCodeFields();
        bindAssignHints();
    });

    function setDoor(door) {
        var play = door === "play";
        document.body.classList.toggle("door-play", play);
        document.body.classList.toggle("door-course", !play);
        var playButton = document.getElementById("door-play");
        var courseButton = document.getElementById("door-course");
        if (playButton) {
            playButton.setAttribute("aria-pressed", play ? "true" : "false");
        }
        if (courseButton) {
            courseButton.setAttribute("aria-pressed", play ? "false" : "true");
        }
        try {
            localStorage.setItem("stem_lab_door", play ? "play" : "course");
        } catch (error) {
            return;
        }
    }

    function bindDoor() {
        var playButton = document.getElementById("door-play");
        var courseButton = document.getElementById("door-course");
        var stored = "course";
        try {
            stored = localStorage.getItem("stem_lab_door") === "play" ? "play" : "course";
        } catch (error) {
            stored = "course";
        }
        setDoor(stored);
        if (playButton) {
            playButton.addEventListener("click", function () { setDoor("play"); });
        }
        if (courseButton) {
            courseButton.addEventListener("click", function () { setDoor("course"); });
        }
    }

    function bindCopy() {
        document.querySelectorAll("[data-copy]").forEach(function (button) {
            button.addEventListener("click", function () {
                var value = button.getAttribute("data-copy") || "";
                if (!value) {
                    return;
                }
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(value).then(function () {
                        StemLab.toast("Code copied.");
                    }).catch(function () {
                        StemLab.toast("Copy the code from the page.");
                    });
                    return;
                }
                StemLab.toast("Copy the code from the page.");
            });
        });
    }

    function bindAssignHints() {
        document.querySelectorAll("select[name='lab_id']").forEach(function (select) {
            var hint = select.parentElement ? select.parentElement.querySelector("[data-unit-hint]") : null;
            if (!hint) {
                return;
            }
            function paint() {
                var option = select.options[select.selectedIndex];
                var unit = option ? option.getAttribute("data-unit") || "" : "";
                hint.textContent = unit === "" ? "" : "The target band uses " + unit + ".";
            }
            select.addEventListener("change", paint);
            paint();
        });
    }

    function bindCodeFields() {
        ["join-code", "room-code"].forEach(function (id) {
            var field = document.getElementById(id);
            if (!field) {
                return;
            }
            field.addEventListener("input", function () {
                var next = field.value.toUpperCase().replace(/[^ABCDEFGHJKLMNPQRSTUVWXYZ23456789]/g, "").slice(0, 6);
                if (next !== field.value) {
                    field.value = next;
                }
            });
        });
    }

    function markOffline(button) {
        button.textContent = "Saved on this browser";
        button.setAttribute("aria-pressed", "true");
    }

    function bindOffline() {
        var button = document.getElementById("save-offline");
        if (!button) {
            return;
        }
        if (!("serviceWorker" in navigator)) {
            button.hidden = true;
            return;
        }
        navigator.serviceWorker.getRegistration().then(function (registration) {
            if (registration) {
                markOffline(button);
            }
        }).catch(function () {
            return null;
        });
        button.addEventListener("click", function () {
            navigator.serviceWorker.register("/sw.js").then(function () {
                var pages = [
                    "/",
                    "/course.php",
                    "/simulations/projectile.php",
                    "/simulations/slope.php",
                    "/simulations/bounce.php",
                    "/simulations/energy.php",
                    "/simulations/spring.php",
                    "/simulations/collision.php",
                    "/simulations/orbital.php",
                    "/simulations/gas.php",
                    "/simulations/sort.php",
                    "/simulations/search.php"
                ];
                return Promise.all(pages.map(function (path) {
                    return fetch(path, { credentials: "same-origin" });
                }));
            }).then(function () {
                markOffline(button);
                StemLab.toast("Saved. This browser can reopen the labs it has already visited.");
            }).catch(function () {
                StemLab.toast("Offline save is not available in this browser.");
            });
        });
    }
}());
