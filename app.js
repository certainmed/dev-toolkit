/* =========================================
   The Dev Toolkit — Application Logic
   ========================================= */

document.addEventListener('DOMContentLoaded', () => {
    // ───── Helpers ─────
    const $ = (id) => document.getElementById(id);
    const val = (id) => $(id).value;
    const setVal = (id, v) => { $(id).value = v; };
    const setText = (id, v) => { $(id).textContent = v; };
    const setHTML = (id, v) => { $(id).innerHTML = v; };

    // ───── Navigation ─────
    function initNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        const toolPanels = document.querySelectorAll('.tool-panel');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(n => n.classList.remove('active'));
                toolPanels.forEach(p => p.classList.remove('active'));

                item.classList.add('active');
                $('tool-' + item.dataset.tool).classList.add('active');

                if (window.innerWidth <= 768) {
                    toggleSidebar();
                }
            });
        });
    }

    function toggleSidebar() {
        $('sidebar').classList.toggle('open');
        $('sidebar-overlay').classList.toggle('show');
    }

    // Expose to inline onclick handlers
    window.toggleSidebar = toggleSidebar;

    // ───── Toast Notification ─────
    let toastTimeout = null;

    function showToast(message = 'Copied to clipboard!') {
        const toastEl = $('toast');
        toastEl.textContent = message;
        toastEl.classList.add('show');

        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 1800);
    }

    // ───── Clipboard Utilities ─────
    function copyFromElement(id) {
        const element = $(id);
        const text = (element.innerText || element.textContent)
            .replace('Copy', '')
            .trim();

        navigator.clipboard.writeText(text)
            .then(() => showToast())
            .catch(() => showToast('Failed to copy'));
    }

    function copyTextarea(id) {
        navigator.clipboard.writeText(val(id))
            .then(() => showToast())
            .catch(() => showToast('Failed to copy'));
    }

    function swapTextareas(inputId, outputId) {
        const inputVal = val(inputId);
        const outputVal = val(outputId);
        setVal(inputId, outputVal);
        setVal(outputId, inputVal);
    }

    // Expose clipboard functions globally
    window.copyFromElement = copyFromElement;
    window.copyTextarea = copyTextarea;
    window.swapTextareas = swapTextareas;

    // ───── Hex to RGBA ─────
    function hexToRGBA(hex, opacity) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }

    // ═══════════════════════════════════════
    //  BOX SHADOW GENERATOR
    // ═══════════════════════════════════════
    function updateBoxShadow() {
        const horizontal = val('bs-h');
        const vertical   = val('bs-v');
        const blur        = val('bs-b');
        const spread      = val('bs-s');
        const color       = val('bs-c');
        const opacity     = parseFloat(val('bs-o')) || 0.5;
        const inset       = $('bs-i').checked;

        // Update display values
        setText('bs-hv', horizontal);
        setText('bs-vv', vertical);
        setText('bs-bv', blur);
        setText('bs-sv', spread);

        const rgba = hexToRGBA(color, opacity);
        const shadow = `${inset ? 'inset ' : ''}${horizontal}px ${vertical}px ${blur}px ${spread}px ${rgba}`;

        $('bs-prev').style.boxShadow = shadow;
        setHTML('bs-out', `<button class="copy-button" onclick="copyFromElement('bs-out')">Copy</button>box-shadow: ${shadow};`);
    }

    window.updateBoxShadow = updateBoxShadow;
    updateBoxShadow();

    // ═══════════════════════════════════════
    //  GRADIENT MAKER
    // ═══════════════════════════════════════
    function updateGradient() {
        const angle  = val('gr-a');
        const color1 = val('gr-c1');
        const color2 = val('gr-c2');
        const color3 = val('gr-c3');
        const useColor3 = $('gr-c3e').checked;
        const stop1  = val('gr-s1');
        const stop2  = val('gr-s2');

        setText('gr-av', angle);

        const gradient = useColor3
            ? `linear-gradient(${angle}deg, ${color1} ${stop1}%, ${color3} 50%, ${color2} ${stop2}%)`
            : `linear-gradient(${angle}deg, ${color1} ${stop1}%, ${color2} ${stop2}%)`;

        $('gr-prev').style.background = gradient;
        setHTML('gr-out', `<button class="copy-button" onclick="copyFromElement('gr-out')">Copy</button>background: ${gradient};`);
    }

    function applyGradientPreset(c1, c2) {
        $('gr-c1').value = c1;
        $('gr-c2').value = c2;
        $('gr-c3e').checked = false;
        updateGradient();
    }

    window.updateGradient = updateGradient;
    window.applyGradientPreset = applyGradientPreset;
    updateGradient();

    // ═══════════════════════════════════════
    //  BORDER RADIUS PREVIEWER
    // ═══════════════════════════════════════
    function updateBorderRadius() {
        const linked = $('br-lk').checked;
        const cornerIds = ['br-tl', 'br-tr', 'br-br', 'br-bl'];

        if (linked) {
            const active = document.activeElement;
            if (active && cornerIds.includes(active.id)) {
                const syncValue = active.value;
                cornerIds.forEach(id => { $(id).value = syncValue; });
            }
        }

        // Update display values
        cornerIds.forEach(id => {
            setText(id + 'v', val(id));
        });

        const radiusValues = cornerIds.map(id => val(id) + 'px').join(' ');
        const preview = $('br-prev');
        preview.style.borderRadius = radiusValues;
        preview.style.background = val('br-bg');

        setHTML('br-out', `<button class="copy-button" onclick="copyFromElement('br-out')">Copy</button>border-radius: ${radiusValues};`);
    }

    window.updateBorderRadius = updateBorderRadius;
    updateBorderRadius();

    // ═══════════════════════════════════════
    //  BASE64 ENCODER / DECODER
    // ═══════════════════════════════════════
    function base64Encode() {
        try {
            const encoded = btoa(unescape(encodeURIComponent(val('b64-in'))));
            setVal('b64-ot', encoded);
        } catch (error) {
            setVal('b64-ot', 'Error: ' + error.message);
        }
    }

    function base64Decode() {
        try {
            const decoded = decodeURIComponent(escape(atob(val('b64-in'))));
            setVal('b64-ot', decoded);
        } catch {
            setVal('b64-ot', 'Error: Invalid Base64 input');
        }
    }

    window.base64Encode = base64Encode;
    window.base64Decode = base64Decode;

    // ═══════════════════════════════════════
    //  URL ENCODER / DECODER
    // ═══════════════════════════════════════
    function urlEncode() {
        setVal('url-ot', encodeURIComponent(val('url-in')));
    }

    function urlDecode() {
        try {
            setVal('url-ot', decodeURIComponent(val('url-in')));
        } catch {
            setVal('url-ot', 'Error: Invalid encoded URI');
        }
    }

    window.urlEncode = urlEncode;
    window.urlDecode = urlDecode;

    // ═══════════════════════════════════════
    //  HTML ENTITY ENCODER / DECODER
    // ═══════════════════════════════════════
    const HTML_ENTITY_MAP = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };

    function htmlEntityEncode() {
        const encoded = val('htm-in').replace(/[&<>"']/g, char => HTML_ENTITY_MAP[char]);
        setVal('htm-ot', encoded);
    }

    function htmlEntityDecode() {
        const parser = new DOMParser();
        const doc = parser.parseFromString(val('htm-in'), 'text/html');
        setVal('htm-ot', doc.documentElement.textContent);
    }

    window.htmlEntityEncode = htmlEntityEncode;
    window.htmlEntityDecode = htmlEntityDecode;

    // ═══════════════════════════════════════
    //  CASE CONVERTER
    // ═══════════════════════════════════════
    function convertCase(type) {
        const input = val('cc-in');
        const words = input.trim().split(/[\s_\-\.]+/).filter(Boolean);
        let result = '';

        switch (type) {
            case 'upper':
                result = input.toUpperCase();
                break;
            case 'lower':
                result = input.toLowerCase();
                break;
            case 'title':
                result = words.map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ');
                break;
            case 'sentence':
                result = input.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, c => c.toUpperCase());
                break;
            case 'camel':
                result = words.map((w, i) =>
                    i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()
                ).join('');
                break;
            case 'pascal':
                result = words.map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join('');
                break;
            case 'snake':
                result = words.map(w => w.toLowerCase()).join('_');
                break;
            case 'kebab':
                result = words.map(w => w.toLowerCase()).join('-');
                break;
            case 'const':
                result = words.map(w => w.toUpperCase()).join('_');
                break;
            case 'dot':
                result = words.map(w => w.toLowerCase()).join('.');
                break;
            case 'toggle':
                result = input.split('').map(c =>
                    c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()
                ).join('');
                break;
        }

        setVal('cc-ot', result);
    }

    window.convertCase = convertCase;

    // ═══════════════════════════════════════
    //  JSON FORMATTER
    // ═══════════════════════════════════════
    function jsonFormat() {
        try {
            const parsed = JSON.parse(val('js-in'));
            const indent = parseInt(val('js-id')) || 2;
            setVal('js-ot', JSON.stringify(parsed, null, indent));
            setHTML('js-st', '<span style="color:var(--teal)">✓ Valid JSON — Formatted</span>');
        } catch (error) {
            setHTML('js-st', `<span style="color:var(--rose)">✗ ${error.message}</span>`);
            setVal('js-ot', '');
        }
    }

    function jsonMinify() {
        try {
            const parsed = JSON.parse(val('js-in'));
            setVal('js-ot', JSON.stringify(parsed));
            setHTML('js-st', '<span style="color:var(--teal)">✓ Valid JSON — Minified</span>');
        } catch (error) {
            setHTML('js-st', `<span style="color:var(--rose)">✗ ${error.message}</span>`);
            setVal('js-ot', '');
        }
    }

    function jsonValidate() {
        try {
            JSON.parse(val('js-in'));
            setHTML('js-st', '<span style="color:var(--teal)">✓ Valid JSON!</span>');
        } catch (error) {
            setHTML('js-st', `<span style="color:var(--rose)">✗ Invalid — ${error.message}</span>`);
        }
    }

    window.jsonFormat = jsonFormat;
    window.jsonMinify = jsonMinify;
    window.jsonValidate = jsonValidate;

    // ═══════════════════════════════════════
    //  LOREM IPSUM GENERATOR
    // ═══════════════════════════════════════
    const LOREM_WORDS = [
        "lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing",
        "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore",
        "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam",
        "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi",
        "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure",
        "in", "reprehenderit", "voluptate", "velit", "esse", "cillum", "fugiat",
        "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat",
        "non", "proident", "sunt", "culpa", "qui", "officia", "deserunt",
        "mollit", "anim", "id", "est", "laborum", "porta", "nibh", "venenatis",
        "cras", "pulvinar", "mattis", "nunc", "fermentum", "posuere", "urna",
        "nec", "tincidunt", "praesent", "semper", "feugiat", "lectus",
        "faucibus", "interdum", "eleifend", "mi", "viverra", "purus", "mauris",
        "pellentesque", "habitant", "morbi", "tristique", "senectus",
        "malesuada", "fames", "turpis", "egestas", "integer", "vitae", "justo",
        "eget", "lacinia", "accumsan", "lacus", "vel", "facilisis", "volutpat",
        "nullam", "vehicula", "arcu", "cursus", "pretium", "vulputate",
        "sapien", "ornare", "suspendisse", "potenti", "blandit", "libero",
        "varius", "pharetra"
    ];

    function randomWord() {
        return LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)];
    }

    function randomSentence(minWords = 6, maxWords = 14) {
        const length = minWords + Math.floor(Math.random() * (maxWords - minWords + 1));
        const words = [];

        for (let i = 0; i < length; i++) {
            words.push(randomWord());
        }

        words[0] = words[0][0].toUpperCase() + words[0].slice(1);
        return words.join(' ') + '.';
    }

    function randomParagraph(minSentences = 3, maxSentences = 7) {
        const length = minSentences + Math.floor(Math.random() * (maxSentences - minSentences + 1));
        const sentences = [];

        for (let i = 0; i < length; i++) {
            sentences.push(randomSentence());
        }

        return sentences.join(' ');
    }

    function generateLoremIpsum() {
        const type = val('lo-tp');
        const count = parseInt(val('lo-ct')) || 1;
        const startClassic = $('lo-st').checked;
        let result = '';

        switch (type) {
            case 'paragraphs': {
                const paragraphs = [];
                for (let i = 0; i < count; i++) paragraphs.push(randomParagraph());
                result = paragraphs.join('\n\n');
                break;
            }
            case 'sentences': {
                const sentences = [];
                for (let i = 0; i < count; i++) sentences.push(randomSentence());
                result = sentences.join(' ');
                break;
            }
            case 'words': {
                const words = [];
                for (let i = 0; i < count; i++) words.push(randomWord());
                result = words.join(' ');
                break;
            }
        }

        if (startClassic && result.length > 30) {
            result = 'Lorem ipsum dolor sit amet, ' + result.slice(result.indexOf(' ', 8) + 1);
        }

        setVal('lo-ot', result);

        const wordCount = result.split(/\s+/).filter(Boolean).length;
        setText('lo-info', `${wordCount} words · ${result.length} chars`);
    }

    window.generateLoremIpsum = generateLoremIpsum;
    generateLoremIpsum();

    // ───── Initialize ─────
    initNavigation();
});
