document.addEventListener("DOMContentLoaded", () => {
    const byId = (id) => document.getElementById(id);
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const asNumber = (value, fallback) => {
        if (typeof value === "string" && value.trim() === "") return fallback;
        const number = Number(value);
        return Number.isFinite(number) ? number : fallback;
    };

    function normalizeNumberInput(input, fallback, min, max, decimals = 0) {
        let value = asNumber(input.value, fallback);
        value = clamp(value, min, max);
        const fixed = decimals > 0 ? value.toFixed(decimals).replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1") : String(Math.round(value));
        input.value = fixed;
        return value;
    }

    const nav = {
        container: byId("tool-nav"),
        toggle: byId("nav-toggle"),
        backdrop: byId("nav-backdrop"),
        buttons: Array.from(document.querySelectorAll(".tool-nav__button")),
        panels: Array.from(document.querySelectorAll(".tool-panel"))
    };

    function setNavOpen(isOpen) {
        nav.container.classList.toggle("is-open", isOpen);
        nav.toggle.setAttribute("aria-expanded", String(isOpen));
        nav.backdrop.hidden = !isOpen;
        document.body.classList.toggle("nav-open", isOpen);
    }

    function activateTool(toolId) {
        nav.buttons.forEach((button) => {
            const isActive = button.dataset.toolTarget === toolId;
            button.classList.toggle("is-active", isActive);
            button.setAttribute("tabindex", isActive ? "0" : "-1");
            if (isActive) {
                button.setAttribute("aria-current", "page");
            } else {
                button.removeAttribute("aria-current");
            }
        });

        nav.panels.forEach((panel) => {
            const isActive = panel.dataset.toolId === toolId;
            panel.classList.toggle("is-active", isActive);
            panel.hidden = !isActive;
        });

        if (window.matchMedia("(max-width: 900px)").matches) {
            setNavOpen(false);
        }
    }

    nav.toggle.addEventListener("click", () => {
        const currentlyOpen = nav.container.classList.contains("is-open");
        setNavOpen(!currentlyOpen);
    });

    nav.backdrop.addEventListener("click", () => setNavOpen(false));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            setNavOpen(false);
        }
    });

    nav.buttons.forEach((button, index) => {
        button.addEventListener("click", () => activateTool(button.dataset.toolTarget));

        button.addEventListener("keydown", (event) => {
            if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
                return;
            }

            event.preventDefault();
            let nextIndex = index;

            if (event.key === "ArrowDown") {
                nextIndex = (index + 1) % nav.buttons.length;
            } else if (event.key === "ArrowUp") {
                nextIndex = (index - 1 + nav.buttons.length) % nav.buttons.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = nav.buttons.length - 1;
            }

            nav.buttons[nextIndex].focus();
        });
    });

    window.addEventListener("resize", () => {
        if (!window.matchMedia("(max-width: 900px)").matches) {
            setNavOpen(false);
        }
    });

    const toast = byId("toast");
    let toastTimer = null;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("is-visible");
        }, 1800);
    }

    async function copyText(value) {
        if (!value) {
            showToast("Nothing to copy");
            return;
        }

        try {
            await navigator.clipboard.writeText(value);
            showToast("Copied");
        } catch {
            try {
                const fallback = document.createElement("textarea");
                fallback.value = value;
                fallback.setAttribute("readonly", "");
                fallback.style.position = "fixed";
                fallback.style.opacity = "0";
                document.body.appendChild(fallback);
                fallback.select();
                document.execCommand("copy");
                fallback.remove();
                showToast("Copied");
            } catch {
                showToast("Copy failed - use Ctrl+C");
            }
        }
    }

    document.querySelectorAll("[data-copy-target]").forEach((button) => {
        button.addEventListener("click", () => {
            const target = byId(button.dataset.copyTarget);
            if (!target) {
                showToast("Missing copy target");
                return;
            }

            const value = target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement
                ? target.value
                : target.textContent.trim();

            copyText(value);
        });
    });

    document.querySelectorAll("[data-swap-input]").forEach((button) => {
        button.addEventListener("click", () => {
            const input = byId(button.dataset.swapInput);
            const output = byId(button.dataset.swapOutput);
            if (!input || !output) {
                return;
            }

            const inputValue = input.value;
            input.value = output.value;
            output.value = inputValue;
        });
    });

    const boxShadow = {
        horizontal: byId("bs-h"),
        vertical: byId("bs-v"),
        blur: byId("bs-b"),
        spread: byId("bs-s"),
        color: byId("bs-c"),
        opacity: byId("bs-o"),
        inset: byId("bs-i"),
        valueHorizontal: byId("bs-hv"),
        valueVertical: byId("bs-vv"),
        valueBlur: byId("bs-bv"),
        valueSpread: byId("bs-sv"),
        preview: byId("bs-prev"),
        output: byId("bs-out")
    };

    function hexToRgba(hex, alpha) {
        const sanitized = hex.replace("#", "");
        const red = Number.parseInt(sanitized.slice(0, 2), 16);
        const green = Number.parseInt(sanitized.slice(2, 4), 16);
        const blue = Number.parseInt(sanitized.slice(4, 6), 16);
        return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
    }

    function updateBoxShadow() {
        const horizontal = asNumber(boxShadow.horizontal.value, 5);
        const vertical = asNumber(boxShadow.vertical.value, 5);
        const blur = asNumber(boxShadow.blur.value, 15);
        const spread = asNumber(boxShadow.spread.value, 0);
        const opacity = normalizeNumberInput(boxShadow.opacity, 0.5, 0, 1, 2);

        boxShadow.valueHorizontal.textContent = String(Math.round(horizontal));
        boxShadow.valueVertical.textContent = String(Math.round(vertical));
        boxShadow.valueBlur.textContent = String(Math.round(blur));
        boxShadow.valueSpread.textContent = String(Math.round(spread));

        const rgba = hexToRgba(boxShadow.color.value, opacity);
        const shadow = `${boxShadow.inset.checked ? "inset " : ""}${horizontal}px ${vertical}px ${blur}px ${spread}px ${rgba}`;

        boxShadow.preview.style.boxShadow = shadow;
        boxShadow.output.textContent = `box-shadow: ${shadow};`;
    }

    [boxShadow.horizontal, boxShadow.vertical, boxShadow.blur, boxShadow.spread, boxShadow.color, boxShadow.opacity].forEach((input) => {
        input.addEventListener("input", updateBoxShadow);
    });
    boxShadow.inset.addEventListener("change", updateBoxShadow);

    const gradient = {
        angle: byId("gr-a"),
        angleValue: byId("gr-av"),
        color1: byId("gr-c1"),
        color2: byId("gr-c2"),
        color3: byId("gr-c3"),
        stop1: byId("gr-s1"),
        stop2: byId("gr-s2"),
        useColor3: byId("gr-c3e"),
        preview: byId("gr-prev"),
        output: byId("gr-out"),
        presets: Array.from(document.querySelectorAll("[data-preset-c1]"))
    };

    function updateGradient() {
        const angle = normalizeNumberInput(gradient.angle, 90, 0, 360, 0);
        let stop1 = normalizeNumberInput(gradient.stop1, 0, 0, 100, 0);
        let stop2 = normalizeNumberInput(gradient.stop2, 100, 0, 100, 0);

        if (stop1 > stop2) {
            [stop1, stop2] = [stop2, stop1];
            gradient.stop1.value = String(stop1);
            gradient.stop2.value = String(stop2);
        }

        gradient.angleValue.textContent = String(angle);

        const middleStop = Math.round((stop1 + stop2) / 2);
        const css = gradient.useColor3.checked
            ? `linear-gradient(${angle}deg, ${gradient.color1.value} ${stop1}%, ${gradient.color3.value} ${middleStop}%, ${gradient.color2.value} ${stop2}%)`
            : `linear-gradient(${angle}deg, ${gradient.color1.value} ${stop1}%, ${gradient.color2.value} ${stop2}%)`;

        gradient.preview.style.background = css;
        gradient.output.textContent = `background: ${css};`;
    }

    [gradient.angle, gradient.color1, gradient.color2, gradient.color3, gradient.stop1, gradient.stop2].forEach((input) => {
        input.addEventListener("input", updateGradient);
    });
    gradient.useColor3.addEventListener("change", updateGradient);

    gradient.presets.forEach((button) => {
        button.addEventListener("click", () => {
            gradient.color1.value = button.dataset.presetC1;
            gradient.color2.value = button.dataset.presetC2;
            gradient.useColor3.checked = false;
            updateGradient();
        });
    });

    const borderRadius = {
        linked: byId("br-lk"),
        sliders: [byId("br-tl"), byId("br-tr"), byId("br-br"), byId("br-bl")],
        labels: [byId("br-tlv"), byId("br-trv"), byId("br-brv"), byId("br-blv")],
        color: byId("br-bg"),
        preview: byId("br-prev"),
        output: byId("br-out")
    };

    function updateBorderRadius(sourceSlider = borderRadius.sliders[0]) {
        if (borderRadius.linked.checked) {
            const sharedValue = sourceSlider.value;
            borderRadius.sliders.forEach((slider) => {
                slider.value = sharedValue;
            });
        }

        const values = borderRadius.sliders.map((slider, index) => {
            borderRadius.labels[index].textContent = slider.value;
            return `${slider.value}px`;
        });

        borderRadius.preview.style.borderRadius = values.join(" ");
        borderRadius.preview.style.background = borderRadius.color.value;
        borderRadius.output.textContent = `border-radius: ${values.join(" ")};`;
    }

    borderRadius.sliders.forEach((slider) => {
        slider.addEventListener("input", () => updateBorderRadius(slider));
    });
    borderRadius.linked.addEventListener("change", () => updateBorderRadius(borderRadius.sliders[0]));
    borderRadius.color.addEventListener("input", () => updateBorderRadius(borderRadius.sliders[0]));

    function bytesToBase64(bytes) {
        let binary = "";
        const chunkSize = 0x8000;

        for (let index = 0; index < bytes.length; index += chunkSize) {
            const chunk = bytes.subarray(index, index + chunkSize);
            binary += String.fromCharCode(...chunk);
        }

        return btoa(binary);
    }

    function base64ToBytes(base64Text) {
        const sanitized = base64Text.trim().replace(/\s+/g, "");

        if (!sanitized) {
            return new Uint8Array();
        }

        const validFormat = /^[A-Za-z0-9+/]*={0,2}$/.test(sanitized) && sanitized.length % 4 === 0;
        if (!validFormat) {
            throw new Error("Invalid Base64 input");
        }

        const binary = atob(sanitized);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i += 1) {
            bytes[i] = binary.charCodeAt(i);
        }

        return bytes;
    }

    const base64Input = byId("b64-in");
    const base64Output = byId("b64-ot");

    byId("b64-encode").addEventListener("click", () => {
        try {
            const bytes = new TextEncoder().encode(base64Input.value);
            base64Output.value = bytesToBase64(bytes);
        } catch (error) {
            base64Output.value = `Error: ${error.message}`;
        }
    });

    byId("b64-decode").addEventListener("click", () => {
        try {
            const bytes = base64ToBytes(base64Input.value);
            const decoder = new TextDecoder("utf-8", { fatal: true });
            base64Output.value = decoder.decode(bytes);
        } catch {
            base64Output.value = "Error: Invalid Base64 input";
        }
    });

    const urlInput = byId("url-in");
    const urlOutput = byId("url-ot");

    byId("url-encode").addEventListener("click", () => {
        urlOutput.value = encodeURIComponent(urlInput.value);
    });

    byId("url-decode").addEventListener("click", () => {
        try {
            urlOutput.value = decodeURIComponent(urlInput.value);
        } catch {
            urlOutput.value = "Error: Invalid encoded URI";
        }
    });

    const htmlMap = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    const htmlInput = byId("htm-in");
    const htmlOutput = byId("htm-ot");

    byId("htm-encode").addEventListener("click", () => {
        htmlOutput.value = htmlInput.value.replace(/[&<>"']/g, (character) => htmlMap[character]);
    });

    byId("htm-decode").addEventListener("click", () => {
        const decoder = document.createElement("textarea");
        decoder.innerHTML = htmlInput.value;
        htmlOutput.value = decoder.value;
    });

    const caseInput = byId("cc-in");
    const caseOutput = byId("cc-ot");

    function splitWords(text) {
        return text
            .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
            .replace(/[^A-Za-z0-9]+/g, " ")
            .trim()
            .split(/\s+/)
            .filter(Boolean);
    }

    function capitalize(word) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }

    function toSentenceCase(text) {
        return text
            .toLowerCase()
            .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (match) => match.toUpperCase());
    }

    function convertCase(mode) {
        const input = caseInput.value;
        const words = splitWords(input);

        let output = "";

        switch (mode) {
            case "upper":
                output = input.toUpperCase();
                break;
            case "lower":
                output = input.toLowerCase();
                break;
            case "title":
                output = words.map(capitalize).join(" ");
                break;
            case "sentence":
                output = toSentenceCase(input);
                break;
            case "camel":
                output = words
                    .map((word, index) => (index === 0 ? word.toLowerCase() : capitalize(word)))
                    .join("");
                break;
            case "pascal":
                output = words.map(capitalize).join("");
                break;
            case "snake":
                output = words.map((word) => word.toLowerCase()).join("_");
                break;
            case "kebab":
                output = words.map((word) => word.toLowerCase()).join("-");
                break;
            case "const":
                output = words.map((word) => word.toUpperCase()).join("_");
                break;
            case "dot":
                output = words.map((word) => word.toLowerCase()).join(".");
                break;
            case "toggle":
                output = input
                    .split("")
                    .map((character) => (character === character.toUpperCase() ? character.toLowerCase() : character.toUpperCase()))
                    .join("");
                break;
            default:
                output = input;
        }

        caseOutput.value = output;
    }

    document.querySelectorAll("[data-case]").forEach((button) => {
        button.addEventListener("click", () => convertCase(button.dataset.case));
    });

    const json = {
        input: byId("js-in"),
        output: byId("js-ot"),
        indent: byId("js-id"),
        status: byId("js-st")
    };

    function setJsonStatus(message, state = "") {
        json.status.textContent = message;
        if (state) {
            json.status.dataset.state = state;
        } else {
            delete json.status.dataset.state;
        }
    }

    function parseJsonInput() {
        return JSON.parse(json.input.value);
    }

    byId("js-format").addEventListener("click", () => {
        try {
            const parsed = parseJsonInput();
            const indentSize = normalizeNumberInput(json.indent, 2, 2, 8, 0);
            json.output.value = JSON.stringify(parsed, null, indentSize);
            setJsonStatus("Valid JSON formatted successfully.", "success");
        } catch (error) {
            json.output.value = "";
            setJsonStatus(error.message, "error");
        }
    });

    byId("js-minify").addEventListener("click", () => {
        try {
            const parsed = parseJsonInput();
            json.output.value = JSON.stringify(parsed);
            setJsonStatus("Valid JSON minified successfully.", "success");
        } catch (error) {
            json.output.value = "";
            setJsonStatus(error.message, "error");
        }
    });

    byId("js-validate").addEventListener("click", () => {
        try {
            parseJsonInput();
            setJsonStatus("Valid JSON.", "success");
        } catch (error) {
            setJsonStatus(`Invalid JSON: ${error.message}`, "error");
        }
    });

    const lorem = {
        type: byId("lo-tp"),
        count: byId("lo-ct"),
        classic: byId("lo-st"),
        output: byId("lo-ot"),
        info: byId("lo-info"),
        generateButton: byId("lo-generate")
    };

    const loremWords = [
        "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", "sed", "do", "eiusmod", "tempor",
        "incididunt", "ut", "labore", "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud",
        "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure",
        "in", "reprehenderit", "voluptate", "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint",
        "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id",
        "est", "laborum", "porta", "nibh", "venenatis", "cras", "pulvinar", "mattis", "nunc", "fermentum", "posuere", "urna",
        "nec", "tincidunt", "praesent", "semper", "feugiat", "lectus", "faucibus", "interdum", "eleifend", "mi", "viverra",
        "purus", "mauris", "pellentesque", "habitant", "morbi", "tristique", "senectus", "malesuada", "fames", "turpis", "egestas"
    ];

    const classicLeadWords = ["lorem", "ipsum", "dolor", "sit", "amet"];

    function randomWord() {
        const index = Math.floor(Math.random() * loremWords.length);
        return loremWords[index];
    }

    function buildSentence(minWords = 6, maxWords = 14, leadWords = null) {
        const sentenceLength = Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;
        const words = Array.from({ length: sentenceLength }, randomWord);

        if (leadWords) {
            const replaceCount = Math.min(sentenceLength, leadWords.length);
            for (let index = 0; index < replaceCount; index += 1) {
                words[index] = leadWords[index];
            }
        }

        words[0] = words[0].charAt(0).toUpperCase() + words[0].slice(1);
        return `${words.join(" ")}.`;
    }

    function buildWords(count, startClassic) {
        const words = Array.from({ length: count }, randomWord);

        if (startClassic) {
            const maxPrefix = Math.min(count, classicLeadWords.length);
            for (let index = 0; index < maxPrefix; index += 1) {
                words[index] = classicLeadWords[index];
            }
        }

        return words.join(" ");
    }

    function buildSentences(count, startClassic) {
        const sentences = Array.from({ length: count }, (_, index) =>
            index === 0 && startClassic ? buildSentence(6, 14, classicLeadWords) : buildSentence()
        );
        return sentences.join(" ");
    }

    function buildParagraphs(count, startClassic) {
        const paragraphs = Array.from({ length: count }, (_, pIndex) => {
            const sentenceCount = Math.floor(Math.random() * 5) + 3;
            return Array.from({ length: sentenceCount }, (_, sIndex) =>
                pIndex === 0 && sIndex === 0 && startClassic ? buildSentence(6, 14, classicLeadWords) : buildSentence()
            ).join(" ");
        });
        return paragraphs.join("\n\n");
    }

    function generateLoremIpsum() {
        const count = normalizeNumberInput(lorem.count, 3, 1, 50, 0);
        const type = lorem.type.value;
        const startClassic = lorem.classic.checked;

        let result = "";

        if (type === "words") {
            result = buildWords(count, startClassic);
        } else if (type === "sentences") {
            result = buildSentences(count, startClassic);
        } else {
            result = buildParagraphs(count, startClassic);
        }

        lorem.output.value = result;
        const wordCount = result.trim() ? result.trim().split(/\s+/).length : 0;
        lorem.info.textContent = `${wordCount} words | ${result.length} characters`;
    }

    lorem.generateButton.addEventListener("click", generateLoremIpsum);

    // Theme toggle
    const themeToggle = byId("theme-toggle");

    function setTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("dev-toolkit-theme", theme);
        const meta = document.getElementById("meta-theme-color");
        if (meta) {
            meta.content = theme === "dark" ? "#0f1419" : "#f6f2e8";
        }
        if (themeToggle) {
            themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme") || "light";
            setTheme(current === "dark" ? "light" : "dark");
        });
        const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
        themeToggle.setAttribute("aria-label", currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }

    // LocalStorage persistence
    const STORAGE_KEY = "dev-toolkit-state";

    function saveState() {
        try {
            const activeBtn = nav.buttons.find((b) => b.classList.contains("is-active"));
            const state = {
                activeTool: activeBtn ? activeBtn.dataset.toolTarget : "box-shadow",
                boxShadow: {
                    h: boxShadow.horizontal.value,
                    v: boxShadow.vertical.value,
                    b: boxShadow.blur.value,
                    s: boxShadow.spread.value,
                    c: boxShadow.color.value,
                    o: boxShadow.opacity.value,
                    i: boxShadow.inset.checked
                },
                gradient: {
                    a: gradient.angle.value,
                    c1: gradient.color1.value,
                    c2: gradient.color2.value,
                    c3: gradient.color3.value,
                    s1: gradient.stop1.value,
                    s2: gradient.stop2.value,
                    c3e: gradient.useColor3.checked
                },
                borderRadius: {
                    values: borderRadius.sliders.map((s) => s.value),
                    bg: borderRadius.color.value,
                    lk: borderRadius.linked.checked
                },
                lorem: {
                    tp: lorem.type.value,
                    ct: lorem.count.value,
                    st: lorem.classic.checked
                },
                json: { id: json.indent.value }
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // localStorage unavailable
        }
    }

    function restoreState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return null;
            const state = JSON.parse(raw);

            if (state.boxShadow) {
                const bs = state.boxShadow;
                if (bs.h != null) boxShadow.horizontal.value = bs.h;
                if (bs.v != null) boxShadow.vertical.value = bs.v;
                if (bs.b != null) boxShadow.blur.value = bs.b;
                if (bs.s != null) boxShadow.spread.value = bs.s;
                if (bs.c != null) boxShadow.color.value = bs.c;
                if (bs.o != null) boxShadow.opacity.value = bs.o;
                if (bs.i != null) boxShadow.inset.checked = bs.i;
            }

            if (state.gradient) {
                const gr = state.gradient;
                if (gr.a != null) gradient.angle.value = gr.a;
                if (gr.c1 != null) gradient.color1.value = gr.c1;
                if (gr.c2 != null) gradient.color2.value = gr.c2;
                if (gr.c3 != null) gradient.color3.value = gr.c3;
                if (gr.s1 != null) gradient.stop1.value = gr.s1;
                if (gr.s2 != null) gradient.stop2.value = gr.s2;
                if (gr.c3e != null) gradient.useColor3.checked = gr.c3e;
            }

            if (state.borderRadius) {
                const br = state.borderRadius;
                if (br.values) {
                    br.values.forEach((val, i) => {
                        if (borderRadius.sliders[i] && val != null) borderRadius.sliders[i].value = val;
                    });
                }
                if (br.bg != null) borderRadius.color.value = br.bg;
                if (br.lk != null) borderRadius.linked.checked = br.lk;
            }

            if (state.lorem) {
                if (state.lorem.tp != null) lorem.type.value = state.lorem.tp;
                if (state.lorem.ct != null) lorem.count.value = state.lorem.ct;
                if (state.lorem.st != null) lorem.classic.checked = state.lorem.st;
            }

            if (state.json && state.json.id != null) {
                json.indent.value = state.json.id;
            }

            return state;
        } catch {
            return null;
        }
    }

    let saveTimer = null;
    function scheduleSave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(saveState, 800);
    }

    // Restore saved state, then initialize
    const savedState = restoreState();

    updateBoxShadow();
    updateGradient();
    updateBorderRadius(borderRadius.sliders[0]);
    generateLoremIpsum();
    setJsonStatus("");
    activateTool(savedState?.activeTool || "box-shadow");

    // Auto-save on input changes and page hide
    document.addEventListener("input", scheduleSave);
    document.addEventListener("change", scheduleSave);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") saveState();
    });
    window.addEventListener("beforeunload", saveState);
});
