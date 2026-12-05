(function () {
    "use strict";

    var KEY = "stem_lab_access";
    var StemLab = window.StemLab = window.StemLab || {};
    var copy = {
        en: {},
        fr: {
            skip: "Aller au contenu",
            labs: "Labos",
            course: "Cours",
            mechanicsCourse: "Cours de mécanique",
            play: "Jouer",
            doorCourse: "Cours",
            commands: "Commandes",
            tour: "Visite",
            access: "Accès",
            bench: "Paillasse",
            classNav: "Classe",
            profile: "Profil",
            admin: "Admin",
            logout: "Se déconnecter",
            login: "Se connecter",
            createAccount: "Créer un compte",
            saveOffline: "Enregistrer hors ligne",
            privacy: "Confidentialité",
            terms: "Conditions",
            statusLink: "État",
            noscript: "Les simulations utilisent JavaScript pour l’animation. La connexion, l’inscription et le consentement fonctionnent encore sans JavaScript.",
            consentTitle: "Cookies et confidentialité",
            consentBody: "Les cookies nécessaires vous gardent connecté et protègent les formulaires. Les préférences et les mesures restent désactivées tant que vous ne les autorisez pas. Cette version ne charge aucun traceur tiers.",
            acceptAll: "Tout accepter",
            necessaryOnly: "Nécessaires seulement",
            customize: "Personnaliser",
            rememberPrefs: "Mémoriser l’affichage des labos",
            allowMetrics: "Autoriser des mesures anonymes",
            saveChoices: "Enregistrer",
            navMotion: "Mouvement",
            navOrbits: "Orbites",
            navGas: "Gaz",
            navSort: "Tri",
            navSearch: "Recherche",
            navPrimary: "Navigation principale",
            legalNav: "Mentions",
            doorGroup: "Niveau de détail",
            heroEyebrow: "Douze semaines, cinq labos ouverts",
            heroTitle: "L’expérience",
            heroEm: "répond.",
            heroLede: "Changez une chose et le modèle répond. Dans le cours, les chiffres mesurés restent fermés jusqu’à ce que vous scelliez une prédiction.",
            startMotion: "Commencer par le mouvement",
            openBench: "Ouvrir votre paillasse",
            createFree: "Créer un compte gratuit",
            findLab: "Trouver un laboratoire",
            labEmpty: "Aucun laboratoire ne correspond.",
            proofWeeks: "Semaines de cours, chacune avec une bande",
            proofFrames: "Images par seconde sur le canevas",
            proofBench: "Paillasse pour les préréglages et l’historique",
            proofAccount: "Compte requis pour essayer un labo",
            courseTitle: "Le cours de mécanique",
            courseIntro: "Douze semaines sur les six paillasses de mécanique. Chaque semaine nomme une bande que les réglages d’ouverture manquent. Les chiffres mesurés restent sur la paillasse jusqu’à ce qu’une prédiction soit scellée.",
            coursePageEyebrow: "Mécanique",
            coursePageTitle: "Un cours, douze semaines",
            coursePageLede: "Deux passages sur les mêmes six paillasses. Chaque semaine a une bande que les réglages d’ouverture manquent. Les chiffres mesurés restent fermés jusqu’à ce que la prédiction soit scellée.",
            courseOpen: "Ouvrir",
            spectacleTitle: "Commencer par un spectacle",
            spectacleLede: "Aucun compte, et aucune formule, n’est requis. Chacun ouvre un laboratoire et joue un seul moment. Les nombres précis restent à côté de l’image.",
            specMotionK: "Mouvement",
            specMotionT: "Un lancer, deux mondes",
            specMotionD: "La Terre, puis le même lancer sur la Lune",
            specOrbitK: "Orbites",
            specOrbitT: "Cinq mondes",
            specOrbitD: "Chacun manque l’étoile exprès",
            specGasK: "Gaz",
            specGasT: "Froid, puis chaud",
            specGasD: "Les mêmes particules, soudain plus rapides",
            specSortK: "Tri",
            specSortT: "L’ordre apparaît",
            specSortD: "Les barres se rangent, comme une liste de contacts",
            specSearchK: "Recherche",
            specSearchT: "La moitié de la rangée disparaît",
            specSearchD: "Trouver une valeur sans lire chaque case",
            seenTitle: "Ce que cet appareil a remarqué",
            seenLede: "Conservé dans ce navigateur seulement. Un « Montre-moi » suffit à laisser une trace.",
            seenEmpty: "Rien encore. Ouvrez un laboratoire et appuyez sur Montre-moi.",
            missionTitle: "Missions terminées sur ce navigateur",
            missionLede: "Chaque laboratoire en contient trois. Elles restent sur cet appareil jusqu’à ce que vous vidiez son stockage.",
            benchTitle: "Une paillasse, pas un diaporama.",
            benchLede: "Chaque laboratoire est un modèle que vous pouvez déranger. Le chiffre à côté est la même grandeur que le dessin, donc l’image et le nombre ne peuvent pas s’écarter.",
            changeTitle: "Changer une variable",
            changeBody: "L’angle, la masse de l’étoile, la température ou l’algorithme. Le reste de la paillasse ne bouge pas, pour que vous voyiez l’effet de ce seul changement.",
            watchTitle: "Regarder le modèle",
            watchBody: "Une parabole, une orbite, une chambre de particules ou une rangée de barres. La couleur désigne une action précise : comparer, échanger, éliminer ou trouvé.",
            keepTitle: "Garder le réglage",
            keepBody: "Connectez-vous si vous voulez retrouver les curseurs demain. Les invités peuvent lancer chaque laboratoire sans compte.",
            accessTitle: "Accès et langue",
            accessLead: "Ces choix restent dans ce navigateur. Les laboratoires, les sceaux et les notes ne changent pas.",
            close: "Fermer",
            language: "Langue",
            textSize: "Taille du texte",
            contrast: "Contraste",
            typeface: "Caractères",
            links: "Liens",
            targets: "Cibles",
            readout: "Lecture des chiffres",
            motion: "Mouvement",
            customary: "Unités à côté",
            optionDefault: "Par défaut",
            optionLarge: "Grand",
            optionLarger: "Plus grand",
            optionLargest: "Très grand",
            optionHigher: "Plus fort",
            optionReadable: "Plus lisible",
            optionUnderlined: "Soulignés",
            optionBigger: "Plus grandes",
            optionScreen: "Lecteur d’écran",
            optionVisible: "Visible aussi",
            optionSystem: "Comme cet appareil",
            optionReduce: "Réduire",
            optionAllow: "Autoriser les canevas",
            optionOff: "Non",
            optionBeside: "Oui, à côté des mètres",
            accessCourse: "Le texte du cours et les nombres notés restent en anglais et en mètres, afin qu’un sceau veuille dire la même chose dans chaque langue.",
            accessMotionNote: "Le mouvement des canevas s’applique au chargement de la page.",
            shortcutHint: "Alt+A ouvre ce panneau. Ctrl+K ouvre les commandes.",
            copyNote: "Copier une note simple",
            resetAccess: "Réinitialiser",
            noteCopied: "Note copiée.",
            noteFailed: "La copie a échoué.",
            besidePrefix: "À côté : ",
            earth: "Terre",
            moon: "Lune",
            mars: "Mars",
            jupiter: "Jupiter",
            launch: "Lancer",
            reset: "Réinitialiser",
            drop: "Lâcher",
            toss: "Lancer vers le haut",
            release: "Relâcher",
            collide: "Collision",
            addPlanet: "Ajouter une planète",
            removeSelected: "Retirer la sélection",
            clear: "Effacer",
            reshuffle: "Remélanger",
            shuffle: "Mélanger",
            newArray: "Nouveau tableau",
            launchAngle: "Angle de lancement",
            initialVelocity: "Vitesse initiale",
            gravity: "Gravité",
            timeInAir: "Temps en l’air",
            maxHeight: "Hauteur max",
            distance: "Distance",
            statusWord: "État",
            predicted: "Trajectoire prévue",
            flown: "Trajectoire suivie",
            previous: "Vol précédent",
            shell: "Projectile",
            howTo: "Comment utiliser ce labo",
            copyLink: "Copier le lien",
            card: "Carte",
            showMe: "Montre-moi",
            handIn: "Rendre",
            pin: "Épingler",
            report: "Rapport",
            seal: "Sceller la prédiction",
            sealedWord: "Scellé",
            closedMark: "Fermé",
            copyTrials: "Copier les essais",
            plainWords: "En clair",
            fieldNotes: "Notes de terrain",
            trials: "Essais",
            predictLabel: "Prédire avant de lancer",
            savePreset: "Enregistrer le préréglage",
            logRun: "Noter l’essai",
            sky0: "Un projectile sous la gravité",
            sky1: "Des corps qui tombent autour d’une étoile",
            sky2: "La chaleur, rendue visible",
            sky3: "L’ordre, un échange à la fois",
            sceneLegend: "Légende de la scène",
            gravityPresets: "Gravités types",
            projectileControls: "Réglages du projectile"
        },
        es: {
            skip: "Saltar al contenido",
            labs: "Labos",
            course: "Curso",
            mechanicsCourse: "Curso de mecánica",
            play: "Jugar",
            doorCourse: "Curso",
            commands: "Comandos",
            tour: "Recorrido",
            access: "Acceso",
            bench: "Banco",
            classNav: "Clase",
            profile: "Perfil",
            admin: "Admin",
            logout: "Salir",
            login: "Entrar",
            createAccount: "Crear una cuenta",
            saveOffline: "Guardar sin conexión",
            privacy: "Privacidad",
            terms: "Términos",
            statusLink: "Estado",
            noscript: "Las simulaciones usan JavaScript para la animación. El acceso, el registro y el consentimiento siguen funcionando sin JavaScript.",
            consentTitle: "Cookies y privacidad",
            consentBody: "Las cookies necesarias mantienen la sesión y protegen los formularios. Las preferencias y las métricas quedan apagadas hasta que usted las permita. Esta versión no carga rastreadores de terceros.",
            acceptAll: "Aceptar todo",
            necessaryOnly: "Solo las necesarias",
            customize: "Personalizar",
            rememberPrefs: "Recordar la presentación de los labos",
            allowMetrics: "Permitir métricas anónimas",
            saveChoices: "Guardar",
            navMotion: "Movimiento",
            navOrbits: "Órbitas",
            navGas: "Gas",
            navSort: "Orden",
            navSearch: "Búsqueda",
            navPrimary: "Navegación principal",
            legalNav: "Avisos",
            doorGroup: "Nivel de detalle",
            heroEyebrow: "Doce semanas, cinco labos abiertos",
            heroTitle: "El experimento",
            heroEm: "responde.",
            heroLede: "Cambie una cosa y el modelo responde. En el curso, las cifras medidas siguen cerradas hasta que selle una predicción.",
            startMotion: "Empezar por el movimiento",
            openBench: "Abrir su banco",
            createFree: "Crear una cuenta gratis",
            findLab: "Buscar un laboratorio",
            labEmpty: "Ningún laboratorio coincide.",
            proofWeeks: "Semanas de curso, cada una con una banda",
            proofFrames: "Cuadros por segundo en el lienzo",
            proofBench: "Banco para preajustes e historial",
            proofAccount: "Cuenta necesaria para probar un labo",
            courseTitle: "El curso de mecánica",
            courseIntro: "Doce semanas en los seis bancos de mecánica. Cada semana nombra una banda que los controles iniciales no alcanzan. Las cifras medidas siguen en el banco hasta que se sella una predicción.",
            coursePageEyebrow: "Mecánica",
            coursePageTitle: "Un curso, doce semanas",
            coursePageLede: "Dos pasadas por los mismos seis bancos. Cada semana tiene una banda que los controles iniciales no alcanzan. Las cifras medidas siguen cerradas hasta que se sella la predicción.",
            courseOpen: "Abrir",
            spectacleTitle: "Empiece por un espectáculo",
            spectacleLede: "No hace falta una cuenta ni una fórmula. Cada uno abre un laboratorio y muestra un solo momento. Los números precisos quedan junto a la imagen.",
            specMotionK: "Movimiento",
            specMotionT: "Un lanzamiento, dos mundos",
            specMotionD: "La Tierra y luego el mismo lanzamiento en la Luna",
            specOrbitK: "Órbitas",
            specOrbitT: "Cinco mundos",
            specOrbitD: "Cada uno falla la estrella a propósito",
            specGasK: "Gas",
            specGasT: "Frío, luego caliente",
            specGasD: "Las mismas partículas, de pronto más rápidas",
            specSortK: "Orden",
            specSortT: "Aparece el orden",
            specSortD: "Las barras se colocan, como una lista de contactos",
            specSearchK: "Búsqueda",
            specSearchT: "La mitad de la fila desaparece",
            specSearchD: "Encontrar un valor sin leer cada celda",
            seenTitle: "Lo que este aparato ha notado",
            seenLede: "Guardado solo en este navegador. Un «Muéstrame» basta para dejar una marca.",
            seenEmpty: "Nada todavía. Abra un laboratorio y pulse Muéstrame.",
            missionTitle: "Misiones terminadas en este navegador",
            missionLede: "Cada laboratorio tiene tres. Siguen en este aparato hasta que vacíe su almacenamiento.",
            benchTitle: "Un banco, no una presentación.",
            benchLede: "Cada laboratorio es un modelo que puede alterar. La cifra de al lado es la misma magnitud que el dibujo, así que la imagen y el número no pueden separarse.",
            changeTitle: "Cambiar una variable",
            changeBody: "El ángulo, la masa de la estrella, la temperatura o el algoritmo. El resto del banco no se mueve, para que vea qué hizo ese único cambio.",
            watchTitle: "Mirar el modelo",
            watchBody: "Una parábola, una órbita, una cámara de partículas o una fila de barras. El color nombra una acción concreta: comparar, intercambiar, eliminar o encontrado.",
            keepTitle: "Conservar el ajuste",
            keepBody: "Entre si quiere recuperar los controles mañana. Quien visita puede ejecutar cada laboratorio sin una cuenta.",
            accessTitle: "Acceso e idioma",
            accessLead: "Estas elecciones se quedan en este navegador. Los laboratorios, los sellos y las notas no cambian.",
            close: "Cerrar",
            language: "Idioma",
            textSize: "Tamaño del texto",
            contrast: "Contraste",
            typeface: "Tipo de letra",
            links: "Enlaces",
            targets: "Objetivos",
            readout: "Lectura de las cifras",
            motion: "Movimiento",
            customary: "Unidades al lado",
            optionDefault: "Predeterminado",
            optionLarge: "Grande",
            optionLarger: "Más grande",
            optionLargest: "Muy grande",
            optionHigher: "Más alto",
            optionReadable: "Más legible",
            optionUnderlined: "Subrayados",
            optionBigger: "Más grandes",
            optionScreen: "Lector de pantalla",
            optionVisible: "Visible también",
            optionSystem: "Como este aparato",
            optionReduce: "Reducir",
            optionAllow: "Permitir los lienzos",
            optionOff: "No",
            optionBeside: "Sí, junto a los metros",
            accessCourse: "El texto del curso y los números calificados siguen en inglés y en metros, para que un sello signifique lo mismo en cada idioma.",
            accessMotionNote: "El movimiento de los lienzos se aplica al cargar la página.",
            shortcutHint: "Alt+A abre este panel. Ctrl+K abre los comandos.",
            copyNote: "Copiar una nota sencilla",
            resetAccess: "Restablecer",
            noteCopied: "Nota copiada.",
            noteFailed: "No se pudo copiar.",
            besidePrefix: "Al lado: ",
            earth: "Tierra",
            moon: "Luna",
            mars: "Marte",
            jupiter: "Júpiter",
            launch: "Lanzar",
            reset: "Restablecer",
            drop: "Soltar",
            toss: "Lanzar hacia arriba",
            release: "Soltar el resorte",
            collide: "Colisión",
            addPlanet: "Añadir un planeta",
            removeSelected: "Quitar la selección",
            clear: "Vaciar",
            reshuffle: "Rebarajar",
            shuffle: "Mezclar",
            newArray: "Nuevo arreglo",
            launchAngle: "Ángulo de lanzamiento",
            initialVelocity: "Velocidad inicial",
            gravity: "Gravedad",
            timeInAir: "Tiempo en el aire",
            maxHeight: "Altura máxima",
            distance: "Distancia",
            statusWord: "Estado",
            predicted: "Trayectoria prevista",
            flown: "Trayectoria seguida",
            previous: "Vuelo anterior",
            shell: "Proyectil",
            howTo: "Cómo usar este labo",
            copyLink: "Copiar el enlace",
            card: "Tarjeta",
            showMe: "Muéstrame",
            handIn: "Entregar",
            pin: "Fijar",
            report: "Informe",
            seal: "Sellar la predicción",
            sealedWord: "Sellado",
            closedMark: "Cerrado",
            copyTrials: "Copiar los ensayos",
            plainWords: "En palabras llanas",
            fieldNotes: "Notas de campo",
            trials: "Ensayos",
            predictLabel: "Prediga antes de ejecutar",
            savePreset: "Guardar el preajuste",
            logRun: "Anotar el ensayo",
            sky0: "Un proyectil bajo la gravedad",
            sky1: "Cuerpos que caen alrededor de una estrella",
            sky2: "El calor, hecho visible",
            sky3: "El orden, un intercambio cada vez",
            sceneLegend: "Leyenda de la escena",
            gravityPresets: "Gravedades de ejemplo",
            projectileControls: "Controles del proyectil"
        }
    };

    var defaults = {
        lang: "en",
        text: "0",
        contrast: "0",
        readable: "0",
        underline: "0",
        targets: "0",
        readout: "0",
        motion: "system",
        customary: "0"
    };
    var current = load();
    var bootedMotion = current.motion;

    StemLab.t = function (key, fallback) {
        if (current.lang === "en") {
            return fallback;
        }
        var pack = copy[current.lang] || {};
        return Object.prototype.hasOwnProperty.call(pack, key) ? pack[key] : fallback;
    };

    function load() {
        var saved = {};
        try {
            saved = JSON.parse(window.localStorage.getItem(KEY) || "{}");
        } catch (error) {
            saved = {};
        }
        var next = {};
        var name;
        for (name in defaults) {
            if (Object.prototype.hasOwnProperty.call(defaults, name)) {
                next[name] = typeof saved[name] === "string" ? saved[name] : defaults[name];
            }
        }
        if (next.lang !== "fr" && next.lang !== "es") {
            next.lang = "en";
        }
        if (next.motion !== "reduce" && next.motion !== "allow") {
            next.motion = "system";
        }
        return next;
    }

    function save(settings) {
        try {
            window.localStorage.setItem(KEY, JSON.stringify(settings));
        } catch (error) {
            return;
        }
    }

    function applyClasses(settings) {
        var root = document.documentElement;
        root.classList.remove("access-text-1", "access-text-2", "access-text-3", "access-contrast", "access-readable", "access-underline", "access-targets", "access-readout", "access-reduce");
        if (settings.text === "1") {
            root.classList.add("access-text-1");
        } else if (settings.text === "2") {
            root.classList.add("access-text-2");
        } else if (settings.text === "3") {
            root.classList.add("access-text-3");
        }
        if (settings.contrast === "1") {
            root.classList.add("access-contrast");
        }
        if (settings.readable === "1") {
            root.classList.add("access-readable");
        }
        if (settings.underline === "1") {
            root.classList.add("access-underline");
        }
        if (settings.targets === "1") {
            root.classList.add("access-targets");
        }
        if (settings.readout === "1") {
            root.classList.add("access-readout");
        }
        if (settings.motion === "reduce") {
            root.classList.add("access-reduce");
        }
        root.lang = settings.lang;
    }

    function writeNode(node, value) {
        if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
            node.setAttribute("placeholder", value);
            return;
        }
        node.textContent = value;
    }

    function original(node, attr, currentValue) {
        var store = attr === "aria" ? "i18nAriaEn" : "i18nEn";
        if (!node.dataset[store]) {
            node.dataset[store] = currentValue;
        }
        return node.dataset[store];
    }

    function translate(lang) {
        var pack = copy[lang] || {};
        document.querySelectorAll("[data-i18n]").forEach(function (node) {
            var key = node.getAttribute("data-i18n");
            if (!key) {
                return;
            }
            var source = node.tagName === "INPUT" || node.tagName === "TEXTAREA"
                ? (node.getAttribute("placeholder") || "")
                : node.textContent;
            var kept = original(node, "text", source);
            var next = lang === "en" ? kept : (Object.prototype.hasOwnProperty.call(pack, key) ? pack[key] : kept);
            writeNode(node, next);
        });
        document.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
            var key = node.getAttribute("data-i18n-aria");
            if (!key) {
                return;
            }
            var kept = original(node, "aria", node.getAttribute("aria-label") || "");
            var next = lang === "en" ? kept : (Object.prototype.hasOwnProperty.call(pack, key) ? pack[key] : kept);
            node.setAttribute("aria-label", next);
        });
    }

    function customaryLine(text) {
        var parts = [];
        String(text || "").replace(/(\d+(?:\.\d+)?)\s*meters?/gi, function (_, raw) {
            parts.push((Number(raw) * 3.280839895).toFixed(1) + " ft");
            return _;
        });
        String(text || "").replace(/(\d+(?:\.\d+)?)\s*m\/s/gi, function (_, raw) {
            parts.push((Number(raw) * 3.280839895).toFixed(1) + " ft/s");
            return _;
        });
        if (!parts.length) {
            return "";
        }
        var prefix = current.lang === "en" ? "Beside that: " : StemLab.t("besidePrefix", "Beside that: ");
        return prefix + parts.join(", ") + ".";
    }

    var customaryObserver = null;
    function watchReadout(on) {
        if (customaryObserver) {
            customaryObserver.disconnect();
            customaryObserver = null;
        }
        var extra = document.getElementById("access-customary");
        if (!on) {
            if (extra) {
                extra.remove();
            }
            return;
        }
        var live = document.getElementById("live");
        if (!live || !live.parentNode) {
            return;
        }
        if (!extra) {
            extra = document.createElement("p");
            extra.id = "access-customary";
            extra.className = "sr-only";
            extra.setAttribute("aria-live", "polite");
            live.insertAdjacentElement("afterend", extra);
        }
        var paint = function () {
            extra.textContent = customaryLine(live.textContent || "");
        };
        paint();
        customaryObserver = new MutationObserver(paint);
        customaryObserver.observe(live, { childList: true, characterData: true, subtree: true });
    }

    function readForm(form) {
        return {
            lang: form.lang.value,
            text: form.text.value,
            contrast: form.contrast.value,
            readable: form.readable.value,
            underline: form.underline.value,
            targets: form.targets.value,
            readout: form.readout.value,
            motion: form.motion.value,
            customary: form.customary.value
        };
    }

    function fillForm(form, settings) {
        form.lang.value = settings.lang;
        form.text.value = settings.text;
        form.contrast.value = settings.contrast;
        form.readable.value = settings.readable;
        form.underline.value = settings.underline;
        form.targets.value = settings.targets;
        form.readout.value = settings.readout;
        form.motion.value = settings.motion;
        form.customary.value = settings.customary;
    }

    function publish(settings, reloadMotion) {
        current = settings;
        save(settings);
        applyClasses(settings);
        translate(settings.lang);
        watchReadout(settings.customary === "1");
        document.dispatchEvent(new CustomEvent("stem-access"));
        if (reloadMotion && settings.motion !== bootedMotion) {
            window.location.reload();
        }
    }

    applyClasses(current);
    translate(current.lang);
    watchReadout(current.customary === "1");

    var opener = document.getElementById("access-open");
    var dialog = document.getElementById("access-dialog");
    var form = document.getElementById("access-form");
    if (opener && dialog && form && typeof dialog.showModal === "function") {
        fillForm(form, current);
        opener.addEventListener("click", function () {
            fillForm(form, current);
            if (!dialog.open) {
                dialog.showModal();
            }
        });
        form.addEventListener("change", function (event) {
            publish(readForm(form), event.target && event.target.name === "motion");
        });
        var note = document.getElementById("access-note");
        if (note) {
            note.addEventListener("click", function () {
                var heading = document.querySelector("h1");
                var live = document.getElementById("live");
                var extra = document.getElementById("access-customary");
                var lines = [document.title];
                if (heading) {
                    lines.push(heading.textContent.replace(/\s+/g, " ").trim());
                }
                if (live && live.textContent.trim()) {
                    lines.push(live.textContent.trim());
                }
                if (extra && extra.textContent.trim()) {
                    lines.push(extra.textContent.trim());
                }
                var text = lines.join("\n");
                var done = function (ok) {
                    if (window.StemLab && typeof StemLab.toast === "function") {
                        StemLab.toast(ok ? StemLab.t("noteCopied", "Note copied.") : StemLab.t("noteFailed", "The copy failed."));
                    }
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
                } else {
                    done(false);
                }
            });
        }
        var reset = document.getElementById("access-reset");
        if (reset) {
            reset.addEventListener("click", function () {
                try {
                    window.localStorage.removeItem(KEY);
                } catch (error) {
                    return;
                }
                window.location.reload();
            });
        }
        document.addEventListener("keydown", function (event) {
            if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || String(event.key).toLowerCase() !== "a") {
                return;
            }
            var tag = document.activeElement ? document.activeElement.tagName : "";
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
                return;
            }
            event.preventDefault();
            if (dialog.open) {
                dialog.close();
            } else {
                fillForm(form, current);
                dialog.showModal();
            }
        });
    }
}());
