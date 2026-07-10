// EVE Playground - Core JavaScript Engine

// --- AUDIO SYNTHESIZER ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  try {
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === 'click') {
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } else if (type === 'step') {
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.02, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.08);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.08);
    } else if (type === 'success') {
      osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
      osc.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.08); // E5
      osc.frequency.setValueAtTime(783.99, audioCtx.currentTime + 0.16); // G5
      gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } else if (type === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, audioCtx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    }
  } catch (e) {
    // web audio blocked
  }
}

function speakText(text) {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.volume = 0.6;
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    // speechSynthesis unsupported or blocked
  }
}

// --- STATE MANAGEMENT ---
let currentSandboxMode = 'success';
let currentEventMode = 'bubble';
let isEventRunning = false;
let eventConsoleHistory = [];

let isLoaderRunning = false;
let loaderLogsHistory = [];
let speedMultiplier = 1.0;

// --- OPENAPI DATASET ---
const openapiYaml = `openapi: 3.0.3
info:
  title: Simple User API
  version: 1.0.0
paths:
  /api/v1/users:
    post:
      summary: Create new user
      parameters:
        - name: Authorization
          in: header
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [username, email]
              properties:
                username:
                  type: string
                  minLength: 3
                email:
                  type: string
                  format: email`;

// --- DOM ELEMENTS: GENERAL & TAB SWITCHER ---
const tabBtns = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

// --- DOM ELEMENTS: SANDBOX TRY-IT ---
const openapiSpecView = document.getElementById('openapi-spec-view');
const reqHeaderAuth = document.getElementById('req-header-auth');
const modeBtns = document.querySelectorAll('.mode-btn');
const inputUsername = document.getElementById('input-username');
const inputEmail = document.getElementById('input-email');
const btnTestApi = document.getElementById('btn-test-api');
const responsePanelBox = document.getElementById('response-panel-box');
const responseStatusBadge = document.getElementById('response-status-badge');
const responsePayloadView = document.getElementById('response-payload-view');

// --- DOM ELEMENTS: EVENT MODEL ---
const eventModeBtns = document.querySelectorAll('.event-mode-btn');
const eventModeTitle = document.getElementById('event-mode-title');
const eventModeDesc = document.getElementById('event-mode-desc');
const checkStopProp = document.getElementById('check-stop-prop');
const btnChildClick = document.getElementById('btn-child-click');
const btnClearEventLogs = document.getElementById('btn-clear-event-logs');
const eventLogsView = document.getElementById('event-logs-view');
const boxGrandparent = document.getElementById('box-grandparent');
const boxParent = document.getElementById('box-parent');
const eventCodePreview = document.getElementById('event-code-preview');
const eventMetaphorText = document.getElementById('event-metaphor-text');
const subTabBtns = document.querySelectorAll('.sub-tab-btn');
const subTabContents = document.querySelectorAll('.sub-tab-content');

// --- DOM ELEMENTS: CSS SPECIFICITY PLAYGROUND ---
const checkCssA = document.getElementById('check-css-a');
const checkCssB = document.getElementById('check-css-b');
const checkCssC = document.getElementById('check-css-c');
const checkCssD = document.getElementById('check-css-d');
const checkCssE = document.getElementById('check-css-e');
const checkCssF = document.getElementById('check-css-f');

const cssTargetBox = document.getElementById('css-target-box');
const cssTargetText = document.getElementById('css-target-text');

const scoreValImportant = document.getElementById('score-val-important');
const scoreValInline = document.getElementById('score-val-inline');
const scoreValId = document.getElementById('score-val-id');
const scoreValClass = document.getElementById('score-val-class');
const scoreValElement = document.getElementById('score-val-element');

const winningRuleTitle = document.getElementById('winning-rule-title');
const winningRuleDesc = document.getElementById('winning-rule-desc');
const cssInspectorRulesView = document.getElementById('css-inspector-rules-view');

// --- DOM ELEMENTS: SEMANTIC HTML & ACCESSIBILITY ---
const a11yScenarioSelect = document.getElementById('a11y-scenario-select');
const a11yPreviewBad = document.getElementById('a11y-preview-bad');
const a11yPreviewGood = document.getElementById('a11y-preview-good');
const btnSimScreenReader = document.getElementById('btn-sim-screen-reader');
const a11yScreenReaderLog = document.getElementById('a11y-screen-reader-log');
const a11yCodeView = document.getElementById('a11y-code-view');

// --- DOM ELEMENTS: SCRIPT LOADING STRATEGIES ---
const loadingStrategySelect = document.getElementById('loading-strategy-select');
const loaderStrategyTitle = document.getElementById('loader-strategy-title');
const loaderStrategyDesc = document.getElementById('loader-strategy-desc');
const loaderCodePreview = document.getElementById('loader-code-preview');
const loaderLogsView = document.getElementById('loader-logs-view');
const btnPlayLoading = document.getElementById('btn-play-loading');
const timelineSweepCursor = document.getElementById('timeline-sweep-cursor');
const statusTrackNormal = document.getElementById('status-track-normal');
const statusTrackAsync = document.getElementById('status-track-async');
const statusTrackDefer = document.getElementById('status-track-defer');
const speedBtns = document.querySelectorAll('.speed-btn');

// --- A11Y MOCK SCENARIOS DATA ---
const a11yScenarios = {
  button: {
    badHtml: `<div onclick="playSound('click'); alert('Div button clicked!')" style="padding: 0.5rem 1rem; background-color: #cbd5e1; color: #334155; font-weight: 600; font-size: 0.72rem; cursor: pointer; border-radius: 4px; border: 1px solid #94a3b8; user-select: none;">Click Me</div>`,
    goodHtml: `<button onclick="playSound('click'); alert('Semantic button clicked!')" class="btn btn-primary" style="font-size: 0.72rem; padding: 0.5rem 1rem;">Click Me</button>`,
    speechBad: "[Silence] ... (Screen readers do not declare this element as a control, and keyboard-only users cannot tab-focus or press Enter to activate it.)",
    speechGood: "Button, 'Click Me'. Keyboard focusable. Press Space or Enter to activate.",
    speechBadTts: "Silence. Screen readers do not declare this element as a control, and keyboard only users cannot tab focus or press Enter to activate it.",
    speechGoodTts: "Button. Click Me. Keyboard focusable. Press Space or Enter to activate.",
    codeCompare: `// ❌ BAD PRACTICE (Non-Semantic div button)
<div onclick="doSubmit()" class="fake-button">
  Click Me
</div>
<!-- Issues: No keyboard focus possible, no Space/Enter trigger, blind users hear raw text "Click Me" without context -->

// ✅ GOOD PRACTICE (Semantic accessible button element)
<button onclick="doSubmit()">
  Click Me
</button>
<!-- Benefits: Focusable by default, Space and Enter key triggers, announced as a button control -->`
  },
  image: {
    badHtml: `<img src="logo-spec.png" style="width: 40px; height: 40px;" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'40\\' height=\\'40\\' viewBox=\\'0 0 100 100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%23f1f5f9\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' font-size=\\'40\\'>🖼️</text></svg>'">`,
    goodHtml: `<img src="logo-spec.png" alt="API visualizer playground logo symbol" style="width: 40px; height: 40px;" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'40\\' height=\\'40\\' viewBox=\\'0 0 100 100\\'><rect width=\\'100\\' height=\\'100\\' fill=\\'%23e2e8f0\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' font-size=\\'40\\'>🖼️</text></svg>'">`,
    speechBad: "Image, 'logo-spec.png'. (Reads the raw file name out loud, which is unhelpful for blind users.)",
    speechGood: "Image, 'API visualizer playground logo symbol'. (Reads the descriptive alt text.)",
    speechBadTts: "Image. logo spec dot p n g.",
    speechGoodTts: "Image. A P I visualizer playground logo symbol.",
    codeCompare: `// ❌ BAD PRACTICE (Missing alt tag)
<img src="logo-spec.png">
<!-- Issues: Screen readers fall back to reading the raw filename out loud, leaving blind users in the dark -->

// ✅ GOOD PRACTICE (Descriptive alt tag)
<img src="logo-spec.png" 
     alt="API visualizer playground logo symbol">
<!-- Benefits: Clearly describes the graphic context for screen readers and search engines -->`
  },
  heading: {
    badHtml: `<span style="font-size: 1.15rem; font-weight: 700; display: block; color: var(--text-main);">Main Topic Header</span>`,
    goodHtml: `<h2 style="font-size: 1.15rem; font-weight: 700; margin: 0; color: var(--text-main);">Main Topic Header</h2>`,
    speechBad: "Text, 'Main Topic Header'. (Read as standard text block; screen readers cannot find any headings on this page to index.)",
    speechGood: "Heading level 2, 'Main Topic Header'. (Index registered; screen reader users can press 'H' to skip and jump to this outline.)",
    speechBadTts: "Text. Main Topic Header.",
    speechGoodTts: "Heading level 2. Main Topic Header.",
    codeCompare: `// ❌ BAD PRACTICE (Styled span looking like a header)
<span class="header-bold-large">
  Main Topic Header
</span>
<!-- Issues: Assistive screen outline lists are empty. Browser sees it as standard text -->

// ✅ GOOD PRACTICE (Semantic heading tags)
<h2>
  Main Topic Header
</h2>
<!-- Benefits: Establishes proper document outlines. Allows key navigation jumps for screen reader software -->`
  }
};

// --- SCRIPT LOADING DATASETS ---
const loaderStrategies = {
  normal: {
    title: "Normal Script Loading (<script>)",
    desc: "The browser blocks HTML parsing as soon as it encounters the script tag. It pauses to download the script, executes it immediately, and only then resumes parsing the HTML. This blocks page rendering (known as parser-blocking).",
    code: `<script src="app.js"></script>`
  },
  async: {
    title: "Async Script Loading (<script async>)",
    desc: "The browser downloads the script concurrently (in the background) while parsing HTML. As soon as the script finishes downloading, the HTML parser blocks immediately to execute the script. Best for independent third-party scripts (like analytics) since execution order is not guaranteed.",
    code: `<script async src="app.js"></script>`
  },
  defer: {
    title: "Defer Script Loading (<script defer>)",
    desc: "The browser downloads the script concurrently (in the background) while parsing HTML. Unlike async, it waits until the HTML parsing is 100% complete before executing the script. Scripts execute in the order they appear in the HTML document. Best for app scripts that depend on the full DOM.",
    code: `<script defer src="app.js"></script>`
  }
};

// --- SYNTAX HIGHLIGHTERS ---
function syntaxHighlightJson(json) {
  if (typeof json !== 'string') {
    json = JSON.stringify(json, undefined, 2);
  }
  json = json.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, function (match) {
    let cls = 'hl-number';
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        cls = 'hl-key';
      } else {
        cls = 'hl-string';
      }
    } else if (/true|false/.test(match)) {
      cls = 'hl-boolean';
    } else if (/null/.test(match)) {
      cls = 'hl-null';
    }
    return '<span class="' + cls + '">' + match + '</span>';
  });
}

function syntaxHighlightYaml(yamlText) {
  yamlText = yamlText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return yamlText.replace(/(#.*)$|([a-zA-Z0-9_-]+):|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)*')|(\b[0-9.]+\b)|(\btrue\b|\bfalse\b|\bnull\b)/gm, function (match, comment, key, dquote, squote, num, bool) {
    if (comment) return `<span class="hl-comment">${comment}</span>`;
    if (key) return `<span class="hl-key">${key}</span>:`;
    if (dquote || squote) return `<span class="hl-string">${match}</span>`;
    if (num) return `<span class="hl-number">${match}</span>`;
    if (bool) return `<span class="hl-boolean">${match}</span>`;
    return match;
  });
}

function syntaxHighlightJs(jsText) {
  jsText = jsText.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return jsText.replace(/(\/\/.*)$|("(?:[^"\\]|\\.)*")|('(?:[^'\\]|\\.)*')|(\b[0-9.]+\b)|(\btrue\b|\bfalse\b|\bnull\b|const|let|function|addEventListener|logEvent|e\.stopPropagation)/gm, function (match, comment, dquote, squote, num, keyword) {
    if (comment) return `<span class="hl-comment">${comment}</span>`;
    if (dquote || squote) return `<span class="hl-string">${match}</span>`;
    if (num) return `<span class="hl-number">${match}</span>`;
    if (keyword) return `<span class="hl-key">${match}</span>`;
    return match;
  });
}

// --- TAB SWITCHER BINDING ---
tabBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    playSound('click');
    const tabId = e.target.getAttribute('data-tab');
    
    tabBtns.forEach(b => b.classList.remove('active'));
    tabPanels.forEach(p => p.classList.remove('active'));
    
    e.target.classList.add('active');
    document.getElementById(tabId).classList.add('active');
  });
});

// --- SUB-TAB SWITCHER BINDING ---
subTabBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    playSound('click');
    const subTabId = e.target.getAttribute('data-sub-tab');
    
    subTabBtns.forEach(b => b.classList.remove('active'));
    subTabContents.forEach(c => c.classList.remove('active'));
    
    e.target.classList.add('active');
    document.getElementById(subTabId).classList.add('active');
  });
});

// --- SANDBOX TRY-IT CONTROLLER ---
modeBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    playSound('click');
    modeBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    
    const mode = e.target.getAttribute('data-mode');
    currentSandboxMode = mode;

    if (mode === 'success') {
      inputUsername.value = 'alex_code';
      inputUsername.disabled = false;
      inputEmail.value = 'alex@school.edu';
      inputEmail.disabled = false;
      reqHeaderAuth.value = 'Bearer mock-token-123';
    } else if (mode === 'bad_req') {
      inputUsername.value = 'al';
      inputUsername.disabled = false;
      inputEmail.value = 'invalid-email';
      inputEmail.disabled = false;
      reqHeaderAuth.value = 'Bearer mock-token-123';
    } else if (mode === 'unauthorized') {
      inputUsername.value = 'alex_code';
      inputUsername.disabled = true;
      inputEmail.value = 'alex@school.edu';
      inputEmail.disabled = true;
      reqHeaderAuth.value = '';
    } else if (mode === 'forbidden') {
      inputUsername.value = 'alex_admin';
      inputUsername.disabled = false;
      inputEmail.value = 'alex@school.edu';
      inputEmail.disabled = false;
      reqHeaderAuth.value = 'Bearer student-restricted-token';
    } else if (mode === 'not_found') {
      inputUsername.value = 'alex_code';
      inputUsername.disabled = false;
      inputEmail.value = 'alex@school.edu';
      inputEmail.disabled = false;
      reqHeaderAuth.value = 'Bearer mock-token-123';
    } else if (mode === 'rate_limit') {
      inputUsername.value = 'alex_code';
      inputUsername.disabled = false;
      inputEmail.value = 'alex@school.edu';
      inputEmail.disabled = false;
      reqHeaderAuth.value = 'Bearer rate-limited-token';
    } else if (mode === 'server_err') {
      inputUsername.value = 'alex_code';
      inputUsername.disabled = false;
      inputEmail.value = 'alex@school.edu';
      inputEmail.disabled = false;
      reqHeaderAuth.value = 'Bearer mock-token-123';
    }
  });
});

// --- TRY-IT SANDBOX TEST TRIGGER ---
btnTestApi.addEventListener('click', () => {
  const authHeaderVal = reqHeaderAuth.value.trim();
  const usernameVal = inputUsername.value.trim();
  const emailVal = inputEmail.value.trim();

  let responseCode = 201;
  let responseStatusText = "201 Created";
  let responseData = {};

  if (currentSandboxMode === 'unauthorized' || authHeaderVal === '') {
    responseCode = 401;
    responseStatusText = "401 Unauthorized";
    responseData = {
      error: "Unauthorized",
      message: "Security token verification failed.",
      resolution: "Please ensure the Authorization header contains a valid 'Bearer <token>' string."
    };
    playSound('error');
  } else if (currentSandboxMode === 'forbidden' || authHeaderVal === 'Bearer student-restricted-token') {
    responseCode = 403;
    responseStatusText = "403 Forbidden";
    responseData = {
      error: "Forbidden",
      message: "Access denied. Standard student privilege is insufficient to register admin users.",
      required_role: "admin",
      user_role: "student"
    };
    playSound('error');
  } else if (currentSandboxMode === 'not_found') {
    responseCode = 404;
    responseStatusText = "404 Not Found";
    responseData = {
      error: "NotFound",
      message: "Resource endpoint '/api/v1/unknown-path' does not exist on this server.",
      available_endpoints: ["POST /api/v1/users"]
    };
    playSound('error');
  } else if (currentSandboxMode === 'rate_limit' || authHeaderVal === 'Bearer rate-limited-token') {
    responseCode = 429;
    responseStatusText = "429 Too Many Requests";
    responseData = {
      error: "TooManyRequests",
      message: "API rate limit exceeded. Too many requests from your IP range.",
      limit: 100,
      window: "1 minute",
      retry_after_seconds: 45
    };
    playSound('error');
  } else if (currentSandboxMode === 'server_err') {
    responseCode = 500;
    responseStatusText = "500 Internal Server Error";
    responseData = {
      error: "InternalServerError",
      message: "An unexpected database crash occurred on the host server.",
      stack_trace: "Error: Database pool connection timeout after 5000ms\n    at Pool._connect (db.js:154:19)\n    at process.processTicksAndRejections (task_queues:95:5)"
    };
    playSound('error');
  } else if (usernameVal.length < 3 || !emailVal.includes('@')) {
    responseCode = 400;
    responseStatusText = "400 Bad Request";
    const details = [];
    if (usernameVal.length < 3) {
      details.push({ field: "username", issue: "must be at least 3 characters long (minLength contract check)" });
    }
    if (!emailVal.includes('@')) {
      details.push({ field: "email", issue: "must be a valid email address format containing '@'" });
    }
    responseData = {
      error: "BadRequest",
      message: "OpenAPI Spec Contract Schema validation failed.",
      errors: details
    };
    playSound('error');
  } else {
    responseCode = 201;
    responseStatusText = "201 Created";
    responseData = {
      success: true,
      id: Math.floor(Math.random() * 800) + 100,
      username: usernameVal,
      email: emailVal,
      createdAt: new Date().toISOString()
    };
    playSound('success');
  }

  responseStatusBadge.textContent = responseStatusText;
  
  if (responseCode === 201) {
    responseStatusBadge.className = "status-badge status-200";
    responsePanelBox.style.borderColor = 'rgba(16, 185, 129, 0.4)';
  } else if (responseCode === 429) {
    responseStatusBadge.className = "status-badge status-429";
    responsePanelBox.style.borderColor = 'rgba(245, 158, 11, 0.4)';
  } else {
    responseStatusBadge.className = `status-badge ${responseCode === 400 ? 'status-400' : 'status-401'}`;
    responsePanelBox.style.borderColor = 'rgba(239, 68, 68, 0.4)';
  }

  const formattedResponse = {
    "Status": responseStatusText,
    "Headers": {
      "Content-Type": "application/json",
      "Date": new Date().toUTCString(),
      "Server": "mock-api-engine/v1.0"
    },
    "Body": responseData
  };

  responsePayloadView.innerHTML = syntaxHighlightJson(formattedResponse);
});

// --- JS EVENT MODEL CONTROLLER ---

function updateEventCodePreview() {
  const stopProp = checkStopProp.checked;
  const isCapture = currentEventMode === 'capture';

  const code = `// JS Event Listeners Configured
// 1. Grandparent element listener
grandparent.addEventListener('click', (e) => {
  logEvent('Grandparent reached');
}, ${isCapture ? 'true /* capture */' : 'false /* bubble */'});

// 2. Parent element listener
parent.addEventListener('click', (e) => {
  logEvent('Parent reached');
  ${stopProp ? 'e.stopPropagation(); // Halted!' : '// propagation continues'}
}, ${isCapture ? 'true /* capture */' : 'false /* bubble */'});

// 3. Child button click trigger
child.addEventListener('click', (e) => {
  logEvent('Child clicked');
});`;

  eventCodePreview.innerHTML = syntaxHighlightJs(code);

  // Analogies text
  let metaphor = "";
  if (isCapture) {
    if (stopProp) {
      metaphor = "<strong>Capturing + Halt</strong>: An outer search party begins scanning inwards from the border (Grandparent), reaches the security checkpoint (Parent), gets stopped by a guard (<code>e.stopPropagation()</code>), and is prevented from ever finding the target hiker (Child).";
    } else {
      metaphor = "<strong>Event Capturing</strong>: Like a search party looking for a lost hiker; they start searching from the outer borders (Grandparent), narrow down to the base camp (Parent), and finally locate the hiker (Child).";
    }
  } else {
    if (stopProp) {
      metaphor = "<strong>Bubbling + Halt</strong>: You throw a pebble into the pond. The ripple starts at the splash center (Child), expands to the inner boundary (Parent), but gets stopped by a floating barrier (<code>e.stopPropagation()</code>), shielding the outer shores (Grandparent) from ripples.";
    } else {
      metaphor = "<strong>Event Bubbling</strong>: Like throwing a pebble into a pond; the ripple starts at the splash center (Child) and spreads outwards through parent layers (Parent ➡️ Grandparent) to the shores.";
    }
  }
  eventMetaphorText.innerHTML = metaphor;
}

eventModeBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    playSound('click');
    eventModeBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    
    const mode = e.target.getAttribute('data-event-mode');
    currentEventMode = mode;

    if (mode === 'bubble') {
      eventModeTitle.textContent = "Event Bubbling (Target ➡️ Window)";
      eventModeDesc.textContent = "Events travel from the innermost target element outwards through parent containers up to the root window (Bubble Phase). This is the default browser event behavior.";
    } else {
      eventModeTitle.textContent = "Event Capturing (Window ➡️ Target)";
      eventModeDesc.textContent = "Events travel downwards from the root window through ancestral elements to the target element (Capture Phase). Enabled by passing { capture: true } to addEventListener.";
    }
    updateEventCodePreview();
  });
});

checkStopProp.addEventListener('change', () => {
  playSound('click');
  updateEventCodePreview();
});

function appendEventLog(msg) {
  const timestamp = new Date().toLocaleTimeString();
  eventConsoleHistory.push(`[${timestamp}] ${msg}`);
  eventLogsView.innerHTML = eventConsoleHistory.join('\n');
  
  // Scroll the actual code-container scrollable div
  const container = eventLogsView.closest('.code-container');
  if (container) {
    container.scrollTop = container.scrollHeight;
  }
}

btnClearEventLogs.addEventListener('click', () => {
  playSound('click');
  eventConsoleHistory = [];
  eventLogsView.innerHTML = "[console] Console logs cleared. Click Child element to fire...";
});

// Propagation Animation Triggers
btnChildClick.addEventListener('click', (e) => {
  e.stopPropagation();

  if (isEventRunning) return;
  
  // Auto-switch to the Live Console Logs sub-tab so logs are visible during trace
  subTabBtns.forEach(b => b.classList.remove('active'));
  subTabContents.forEach(c => c.classList.remove('active'));
  document.querySelector('[data-sub-tab="sub-tab-console"]').classList.add('active');
  document.getElementById('sub-tab-console').classList.add('active');

  isEventRunning = true;
  btnChildClick.disabled = true;

  // Clear previous flash states
  boxGrandparent.className = 'event-box';
  boxParent.className = 'event-box';
  btnChildClick.className = 'btn btn-primary';

  eventConsoleHistory = [];
  appendEventLog(`🚀 Click event dispatched on CHILD button.`);

  const stopAtParent = checkStopProp.checked;
  const flashClass = currentEventMode === 'bubble' ? 'flash-bubble' : 'flash-capture';

  // Sequence definitions
  let steps = [];
  if (currentEventMode === 'bubble') {
    steps = [
      { element: btnChildClick, name: "CHILD (Button)", phase: "Target Phase" },
      { element: boxParent, name: "PARENT (div)", phase: "Bubbling Phase", stopAt: true },
      { element: boxGrandparent, name: "GRANDPARENT (div)", phase: "Bubbling Phase" }
    ];
  } else {
    steps = [
      { element: boxGrandparent, name: "GRANDPARENT (div)", phase: "Capture Phase" },
      { element: boxParent, name: "PARENT (div)", phase: "Capture Phase", stopAt: true },
      { element: btnChildClick, name: "CHILD (Button)", phase: "Target Phase" }
    ];
  }

  let stepIdx = 0;

  function runStep() {
    if (stepIdx >= steps.length) {
      playSound('success');
      appendEventLog(`✓ Event propagation finished successfully.`);
      isEventRunning = false;
      btnChildClick.disabled = false;
      return;
    }

    const currentStep = steps[stepIdx];
    playSound('step');

    if (stopAtParent && currentStep.stopAt) {
      currentStep.element.classList.add('flash-halt');
      appendEventLog(`[🛑] Event reached ${currentStep.name} -> event.stopPropagation() called!`);
      appendEventLog(`❌ Event propagation halted. Remaining layers shielded.`);
      playSound('error');
      isEventRunning = false;
      btnChildClick.disabled = false;
      return;
    }

    if (currentStep.element === btnChildClick) {
      btnChildClick.className = `btn btn-primary ${flashClass}`;
    } else {
      currentStep.element.classList.add(flashClass);
    }

    appendEventLog(`[${stepIdx + 1}/${steps.length}] Event reached ${currentStep.name} (${currentStep.phase})`);

    setTimeout(() => {
      if (currentStep.element === btnChildClick) {
        btnChildClick.className = 'btn btn-primary';
      } else {
        currentStep.element.classList.remove(flashClass);
      }
      stepIdx++;
      runStep();
    }, 550);
  }

  runStep();
});

// --- CSS SPECIFICITY CONTROLLER ---

function updateCssSpecificity() {
  const a = checkCssA.checked; // Element (h3)
  const b = checkCssB.checked; // Class (.css-title)
  const c = checkCssC.checked; // Class (.css-target-text) - declared later
  const d = checkCssD.checked; // ID (#css-target-text)
  const e_active = checkCssE.checked; // Inline style
  const f = checkCssF.checked; // !important

  // 1. Determine Winning Layer
  let winningLayer = "none";
  if (f) winningLayer = "important";
  else if (e_active) winningLayer = "inline";
  else if (d) winningLayer = "id";
  else if (c) winningLayer = "class_later"; 
  else if (b) winningLayer = "class_first";
  else if (a) winningLayer = "external";

  // 2. Set dynamic styles to Target box & text
  if (winningLayer === "important") {
    cssTargetText.style.color = "#fb923c";
    cssTargetBox.style.backgroundColor = "rgba(251, 146, 60, 0.08)";
    cssTargetBox.style.borderColor = "rgba(251, 146, 60, 0.3)";
    winningRuleTitle.textContent = "⚠️ Rule F wins: !important Override";
    winningRuleTitle.style.color = "var(--color-danger)";
    winningRuleDesc.textContent = "The !important override directive bypasses the standard CSS specificity cascade completely, overriding even element inline style attributes.";
  } else if (winningLayer === "inline") {
    cssTargetText.style.color = "#ef4444";
    cssTargetBox.style.backgroundColor = "rgba(239, 68, 68, 0.08)";
    cssTargetBox.style.borderColor = "rgba(239, 68, 68, 0.3)";
    winningRuleTitle.textContent = "✍️ Rule E wins: Inline style=\"\" Override";
    winningRuleTitle.style.color = "var(--color-warning)";
    winningRuleDesc.textContent = "Inline styles applied directly inside the HTML element tag have a specificity score weight of 1000, overriding any stylesheet selectors.";
  } else if (winningLayer === "id") {
    cssTargetText.style.color = "#8b5cf6";
    cssTargetBox.style.backgroundColor = "rgba(139, 92, 246, 0.08)";
    cssTargetBox.style.borderColor = "rgba(139, 92, 246, 0.3)";
    winningRuleTitle.textContent = "🆔 Rule D wins: ID Selector (#css-target-text)";
    winningRuleTitle.style.color = "var(--color-primary-alt)";
    winningRuleDesc.textContent = "ID selectors (weight 100) are extremely strong. Rule D easily overrides any class selectors (weight 10) or tag selectors (weight 1).";
  } else if (winningLayer === "class_later") {
    cssTargetText.style.color = "#10b981";
    cssTargetBox.style.backgroundColor = "rgba(16, 185, 129, 0.08)";
    cssTargetBox.style.borderColor = "rgba(16, 185, 129, 0.3)";
    if (b) {
      winningRuleTitle.textContent = "⏱️ Rule C wins: Stylesheet Order Tie-Breaker!";
      winningRuleTitle.style.color = "var(--color-success)";
      winningRuleDesc.textContent = "Both Class selectors (Rule B and Rule C) are active, resulting in a specificity tie (weight 10 vs 10). Rule C wins because it is defined LATER in the stylesheet asset!";
    } else {
      winningRuleTitle.textContent = "🏷️ Rule C wins: Class Selector (.css-target-text)";
      winningRuleTitle.style.color = "var(--color-success)";
      winningRuleDesc.textContent = "The class selector Rule C (weight 10) overrides the tag selector Rule A (weight 1).";
    }
  } else if (winningLayer === "class_first") {
    cssTargetText.style.color = "#06b6d4";
    cssTargetBox.style.backgroundColor = "rgba(6, 182, 212, 0.08)";
    cssTargetBox.style.borderColor = "rgba(6, 182, 212, 0.3)";
    winningRuleTitle.textContent = "🏷️ Rule B wins: Class Selector (.css-title)";
    winningRuleTitle.style.color = "#06b6d4";
    winningRuleDesc.textContent = "Class selectors (weight 10) win over tag element selectors. Here, .css-title overrides the basic element selector h3.";
  } else if (winningLayer === "external") {
    cssTargetText.style.color = "#4f46e5";
    cssTargetBox.style.backgroundColor = "rgba(79, 70, 229, 0.08)";
    cssTargetBox.style.borderColor = "rgba(79, 70, 229, 0.3)";
    winningRuleTitle.textContent = "📄 Rule A wins: Element Tag Selector (h3)";
    winningRuleTitle.style.color = "var(--color-primary)";
    winningRuleDesc.textContent = "The external stylesheet rule (1 element = specificity score 1) styles the heading since no class or ID rules are active to override it.";
  } else {
    cssTargetText.style.color = "var(--text-main)";
    cssTargetBox.style.backgroundColor = "var(--bg-panel)";
    cssTargetBox.style.borderColor = "var(--border-color)";
    winningRuleTitle.textContent = "No Rules Checked";
    winningRuleTitle.style.color = "var(--text-muted)";
    winningRuleDesc.textContent = "All stylesheet and inline overrides are disabled. The target element falls back to browser default user-agent inherit rules.";
  }

  // 3. Update Specificity scoreboard vectors
  let scoreImp = 0;
  let scoreInl = 0;
  let scoreId = 0;
  let scoreCla = 0;
  let scoreEle = 0;

  if (winningLayer === "important") {
    scoreImp = 1;
    scoreEle = 1; 
  } else if (winningLayer === "inline") {
    scoreInl = 1;
  } else if (winningLayer === "id") {
    scoreId = 1;
  } else if (winningLayer === "class_later" || winningLayer === "class_first") {
    scoreCla = 1;
  } else if (winningLayer === "external") {
    scoreEle = 1;
  }

  scoreValImportant.textContent = scoreImp;
  scoreValInline.textContent = scoreInl;
  scoreValId.textContent = scoreId;
  scoreValClass.textContent = scoreCla;
  scoreValElement.textContent = scoreEle;

  // 4. Render Chrome DevTools rules inspector output
  let html = "";

  if (f) {
    const isWinner = winningLayer === "important";
    html += `
<div class="css-rule-block" style="${isWinner ? '' : 'opacity: 0.55;'}">
  <span class="css-comment-line">/* Rule F: !important directive override */</span><br>
  <span class="css-selector">h3</span> {<br>
    <div class="css-rule-body">
      <span class="css-property">color</span>: <span class="css-val-color">#fb923c !important</span>;
    </div>
  }
</div>`;
  } else {
    html += `<div class="css-rule-block css-comment-line">/* Rule F (!important override) disabled */</div>`;
  }

  if (e_active) {
    const isOverridden = winningLayer === "important";
    html += `
<div class="css-rule-block" style="${!isOverridden ? '' : 'opacity: 0.55;'}">
  <span class="css-comment-line">/* Rule E: inline attribute styling on tag */</span><br>
  <span class="css-selector">element.style</span> {<br>
    <div class="css-rule-body">
      <span class="css-property ${isOverridden ? 'css-overridden' : ''}">color</span>: <span class="css-val-color">#ef4444</span>;
    </div>
  }
</div>`;
  } else {
    html += `<div class="css-rule-block css-comment-line">/* Rule E (Inline style attribute) disabled */</div>`;
  }

  if (d) {
    const isOverridden = winningLayer === "important" || winningLayer === "inline";
    html += `
<div class="css-rule-block" style="${!isOverridden ? '' : 'opacity: 0.55;'}">
  <span class="css-comment-line">/* Rule D: External ID Selector */</span><br>
  <span class="css-selector">#css-target-text</span> {<br>
    <div class="css-rule-body">
      <span class="css-property ${isOverridden ? 'css-overridden' : ''}">color</span>: <span class="css-val-color">#8b5cf6</span>;
    </div>
  }
</div>`;
  } else {
    html += `<div class="css-rule-block css-comment-line">/* Rule D (ID Selector) disabled */</div>`;
  }

  if (c) {
    const isOverridden = winningLayer === "important" || winningLayer === "inline" || winningLayer === "id";
    html += `
<div class="css-rule-block" style="${!isOverridden ? '' : 'opacity: 0.55;'}">
  <span class="css-comment-line">/* Rule C: Class selector (Declared LATER in styles.css) */</span><br>
  <span class="css-selector">.css-target-text</span> {<br>
    <div class="css-rule-body">
      <span class="css-property ${isOverridden ? 'css-overridden' : ''}">color</span>: <span class="css-val-color">#10b981</span>;
    </div>
  }
</div>`;
  } else {
    html += `<div class="css-rule-block css-comment-line">/* Rule C (Class Selector) disabled */</div>`;
  }

  if (b) {
    const isOverridden = winningLayer === "important" || winningLayer === "inline" || winningLayer === "id" || winningLayer === "class_later";
    html += `
<div class="css-rule-block" style="${!isOverridden ? '' : 'opacity: 0.55;'}">
  <span class="css-comment-line">/* Rule B: Class selector (Declared EARLIER in styles.css) */</span><br>
  <span class="css-selector">.css-title</span> {<br>
    <div class="css-rule-body">
      <span class="css-property ${isOverridden ? 'css-overridden' : ''}">color</span>: <span class="css-val-color">#06b6d4</span>;
    </div>
  }
</div>`;
  } else {
    html += `<div class="css-rule-block css-comment-line">/* Rule B (Class Selector) disabled */</div>`;
  }

  if (a) {
    const isOverridden = winningLayer !== "external";
    html += `
<div class="css-rule-block" style="${!isOverridden ? '' : 'opacity: 0.55;'}">
  <span class="css-comment-line">/* Rule A: Element selector (styles.css) */</span><br>
  <span class="css-selector">h3</span> {<br>
    <div class="css-rule-body">
      <span class="css-property ${isOverridden ? 'css-overridden' : ''}">color</span>: <span class="css-val-color">#4f46e5</span>;
    </div>
  }
</div>`;
  } else {
    html += `<div class="css-rule-block css-comment-line">/* Rule A (Element selector) disabled */</div>`;
  }

  cssInspectorRulesView.innerHTML = html;
}

[checkCssA, checkCssB, checkCssC, checkCssD, checkCssE, checkCssF].forEach(check => {
  check.addEventListener('change', () => {
    playSound('click');
    updateCssSpecificity();
  });
});

// --- SEMANTIC HTML & ACCESSIBILITY CONTROLLER ---

function updateA11ySandbox() {
  const scenario = a11yScenarioSelect.value;
  const data = a11yScenarios[scenario];

  a11yPreviewBad.innerHTML = data.badHtml;
  a11yPreviewGood.innerHTML = data.goodHtml;
  a11yCodeView.innerHTML = syntaxHighlightJs(data.codeCompare);
  a11yScreenReaderLog.innerHTML = `<span class="hl-comment">[screen reader] Ready. Click the "Run Screen Reader Simulation" button to hear how visually impaired users experience these elements...</span>`;
}

a11yScenarioSelect.addEventListener('change', () => {
  playSound('click');
  updateA11ySandbox();
});

btnSimScreenReader.addEventListener('click', () => {
  playSound('click');
  const scenario = a11yScenarioSelect.value;
  const data = a11yScenarios[scenario];

  const outputText = `❌ BAD PRACTICE READOUT:\n"${data.speechBad}"\n\n✅ GOOD PRACTICE READOUT:\n"${data.speechGood}"`;
  a11yScreenReaderLog.innerHTML = outputText.replace(/\n/g, '<br>');

  const voiceSpeech = `Screen reader simulation. For the non semantic layout: ${data.speechBadTts}. For the semantic accessible layout: ${data.speechGoodTts}`;
  speakText(voiceSpeech);
});

// --- SCRIPT LOADING CONTROLLER ---

function updateLoaderStrategyPreview() {
  const strategy = loadingStrategySelect.value;
  const data = loaderStrategies[strategy];

  loaderStrategyTitle.textContent = data.title;
  loaderStrategyDesc.textContent = data.desc;
  loaderCodePreview.innerHTML = data.code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  // Highlighting active track
  const tracks = {
    normal: document.getElementById('timeline-track-normal'),
    async: document.getElementById('timeline-track-async'),
    defer: document.getElementById('timeline-track-defer')
  };

  Object.keys(tracks).forEach(key => {
    if (tracks[key]) {
      if (key === strategy) {
        tracks[key].classList.add('active-track');
      } else {
        tracks[key].classList.remove('active-track');
      }
    }
  });

  // Reset status tags to Idle
  if (!isLoaderRunning) {
    statusTrackNormal.textContent = "Idle";
    statusTrackNormal.style.color = "var(--text-muted)";
    statusTrackAsync.textContent = "Idle";
    statusTrackAsync.style.color = "var(--text-muted)";
    statusTrackDefer.textContent = "Idle";
    statusTrackDefer.style.color = "var(--text-muted)";
    
    // ONLY reset the logs if log history is currently empty
    if (loaderLogsHistory.length === 0) {
      loaderLogsView.innerHTML = `[browser] Engine ready. Click play button to observe "${data.title}" timeline checkpoints...`;
    }
  }
}

loadingStrategySelect.addEventListener('change', () => {
  playSound('click');
  loaderLogsHistory = []; // Clear the history when switching options
  updateLoaderStrategyPreview();
});

// Speed Multipliers Binder
speedBtns.forEach(btn => {
  btn.addEventListener('click', (e) => {
    if (isLoaderRunning) return;
    playSound('click');
    speedBtns.forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    speedMultiplier = parseFloat(e.target.getAttribute('data-speed'));
  });
});

function appendLoaderLog(timeMs, icon, msg) {
  loaderLogsHistory.push(`[${timeMs}ms] ${icon} ${msg}`);
  loaderLogsView.innerHTML = loaderLogsHistory.join('\n');
  loaderLogsView.parentElement.scrollTop = loaderLogsView.parentElement.scrollHeight;
}

btnPlayLoading.addEventListener('click', () => {
  if (isLoaderRunning) return;
  
  const strategy = loadingStrategySelect.value;
  
  playSound('click');
  isLoaderRunning = true;
  btnPlayLoading.disabled = true;
  timelineSweepCursor.style.display = 'block';
  timelineSweepCursor.style.left = '0%';

  // Dim speed buttons during animation
  speedBtns.forEach(btn => {
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '0.5';
  });

  loaderLogsHistory = []; // Clear history for the new run
  loaderLogsView.innerHTML = '';
  
  // Set tracks initial status
  statusTrackNormal.textContent = "Idle (unselected)";
  statusTrackNormal.style.color = "var(--text-muted)";
  statusTrackAsync.textContent = "Idle (unselected)";
  statusTrackAsync.style.color = "var(--text-muted)";
  statusTrackDefer.textContent = "Idle (unselected)";
  statusTrackDefer.style.color = "var(--text-muted)";

  if (strategy === 'normal') {
    statusTrackNormal.textContent = "Parsing HTML document...";
    statusTrackNormal.style.color = "var(--color-success)";
  } else if (strategy === 'async') {
    statusTrackAsync.textContent = "Parsing HTML document...";
    statusTrackAsync.style.color = "var(--color-success)";
  } else if (strategy === 'defer') {
    statusTrackDefer.textContent = "Parsing HTML document...";
    statusTrackDefer.style.color = "var(--color-success)";
  }

  const baselineDuration = 4000;
  const duration = baselineDuration / speedMultiplier;
  const startTime = Date.now();
  
  // Track flags
  let triggeredFlags = {
    t0: false,
    t15: false,
    t25: false,
    t50: false,
    t55: false,
    t70: false,
    t75: false,
    t80: false,
    t100: false
  };

  const animInterval = setInterval(() => {
    const elapsed = Date.now() - startTime;
    let progress = (elapsed / duration) * 100;

    if (progress >= 100) {
      progress = 100;
      clearInterval(animInterval);
      
      // Final triggers
      if (!triggeredFlags.t100) {
        triggeredFlags.t100 = true;
        playSound('success');
        if (strategy === 'normal') {
          appendLoaderLog(4000, '🟢', 'HTML document parsing complete!');
        } else if (strategy === 'async') {
          appendLoaderLog(4000, '🟢', 'HTML document parsing complete!');
        } else if (strategy === 'defer') {
          appendLoaderLog(4000, '🔴', 'Defer Script execution complete.');
        }
        appendLoaderLog(4000, '✓', `Browser script load test for "${strategy.toUpperCase()}" finished successfully.`);
      }

      timelineSweepCursor.style.display = 'none';
      isLoaderRunning = false;
      btnPlayLoading.disabled = false;
      
      // Restore speed buttons
      speedBtns.forEach(btn => {
        btn.style.pointerEvents = 'auto';
        btn.style.opacity = '1.0';
      });

      // Reset statuses to idle after delay
      setTimeout(() => {
        if (!isLoaderRunning) updateLoaderStrategyPreview();
      }, 1500);
      return;
    }

    timelineSweepCursor.style.left = progress + "%";

    // 1. NORMAL CASE TIMELINE ANIMATION CHECKS
    if (strategy === 'normal') {
      if (progress >= 0 && !triggeredFlags.t0) {
        triggeredFlags.t0 = true;
        playSound('step');
        appendLoaderLog(0, '🟢', 'Browser engine begins parsing HTML outline.');
      }
      if (progress >= 25 && !triggeredFlags.t25) {
        triggeredFlags.t25 = true;
        playSound('error');
        appendLoaderLog(1000, '🛑', 'Normal script tag reached. HTML parser SUSPENDED (blocked!).');
        appendLoaderLog(1000, '🔵', 'Script begins downloading in foreground...');
        statusTrackNormal.textContent = "BLOCKED: Downloading script...";
        statusTrackNormal.style.color = "var(--color-primary-alt)";
      }
      if (progress >= 55 && !triggeredFlags.t55) {
        triggeredFlags.t55 = true;
        playSound('step');
        appendLoaderLog(2200, '🔵', 'Script download complete (took 1200ms).');
        appendLoaderLog(2200, '🔴', 'Script execution begins immediately.');
        statusTrackNormal.textContent = "BLOCKED: Executing script...";
        statusTrackNormal.style.color = "var(--color-danger)";
      }
      if (progress >= 75 && !triggeredFlags.t75) {
        triggeredFlags.t75 = true;
        playSound('step');
        appendLoaderLog(3000, '🔴', 'Script execution complete.');
        appendLoaderLog(3000, '🟢', 'HTML parser resumes.');
        statusTrackNormal.textContent = "Resumed: Parsing remaining HTML...";
        statusTrackNormal.style.color = "var(--color-success)";
      }
    }

    // 2. ASYNC CASE TIMELINE ANIMATION CHECKS
    if (strategy === 'async') {
      if (progress >= 0 && !triggeredFlags.t0) {
        triggeredFlags.t0 = true;
        playSound('step');
        appendLoaderLog(0, '🟢', 'Browser engine begins parsing HTML outline.');
      }
      if (progress >= 15 && !triggeredFlags.t15) {
        triggeredFlags.t15 = true;
        playSound('step');
        appendLoaderLog(600, '🔵', 'Async script tag encountered. Download starts in background.');
        appendLoaderLog(600, '🟢', 'HTML parser continues running concurrently without blocking.');
        statusTrackAsync.textContent = "Concurrent: Parsing HTML + Downloading Script...";
        statusTrackAsync.style.color = "var(--color-primary-alt)";
      }
      if (progress >= 50 && !triggeredFlags.t50) {
        triggeredFlags.t50 = true;
        playSound('error');
        appendLoaderLog(2000, '🔵', 'Script download complete (took 1400ms).');
        appendLoaderLog(2000, '🛑', 'Async script executes immediately! HTML parser SUSPENDED.');
        statusTrackAsync.textContent = "BLOCKED: Executing script...";
        statusTrackAsync.style.color = "var(--color-danger)";
      }
      if (progress >= 70 && !triggeredFlags.t70) {
        triggeredFlags.t70 = true;
        playSound('step');
        appendLoaderLog(2800, '🔴', 'Script execution complete.');
        appendLoaderLog(2800, '🟢', 'HTML parser resumes.');
        statusTrackAsync.textContent = "Resumed: Parsing remaining HTML to complete.";
        statusTrackAsync.style.color = "var(--color-success)";
      }
    }

    // 3. DEFER CASE TIMELINE ANIMATION CHECKS
    if (strategy === 'defer') {
      if (progress >= 0 && !triggeredFlags.t0) {
        triggeredFlags.t0 = true;
        playSound('step');
        appendLoaderLog(0, '🟢', 'Browser engine begins parsing HTML outline.');
      }
      if (progress >= 15 && !triggeredFlags.t15) {
        triggeredFlags.t15 = true;
        playSound('step');
        appendLoaderLog(600, '🔵', 'Defer script tag encountered. Download starts in background.');
        appendLoaderLog(600, '🟢', 'HTML parser continues running concurrently.');
        statusTrackDefer.textContent = "Concurrent: Parsing HTML + Downloading Script...";
        statusTrackDefer.style.color = "var(--color-primary-alt)";
      }
      if (progress >= 55 && !triggeredFlags.t55) {
        triggeredFlags.t55 = true;
        playSound('step');
        appendLoaderLog(2200, '🔵', 'Script download complete (took 1600ms).');
        appendLoaderLog(2200, '🟢', 'HTML parser continues running. Script execution waits in queue.');
        statusTrackDefer.textContent = "Concurrent: Parsing HTML (Download finished)";
        statusTrackDefer.style.color = "var(--color-success)";
      }
      if (progress >= 80 && !triggeredFlags.t80) {
        triggeredFlags.t80 = true;
        playSound('error');
        appendLoaderLog(3200, '🟢', 'HTML document parsing complete! (DOM ready).');
        appendLoaderLog(3200, '🔴', 'Defer Script execution starts now.');
        statusTrackDefer.textContent = "DOM Complete: Executing Defer Script...";
        statusTrackDefer.style.color = "var(--color-danger)";
      }
    }

  }, 40); // 40ms interval represents smooth 25 FPS update
});

// --- INITIAL LOAD ---
window.addEventListener('DOMContentLoaded', () => {
  openapiSpecView.innerHTML = syntaxHighlightYaml(openapiYaml);
  
  // Set default sandbox inputs
  inputUsername.value = 'alex_code';
  inputEmail.value = 'alex@school.edu';
  reqHeaderAuth.value = 'Bearer mock-token-123';
  
  responsePayloadView.innerHTML = `<span class="hl-comment">// Click "Test API Endpoint" above to inspect responses here</span>`;
  responsePanelBox.style.borderColor = 'var(--border-color)';
  responseStatusBadge.textContent = '000 -';
  responseStatusBadge.className = 'status-badge';

  // Initialize event model code
  updateEventCodePreview();

  // Initialize CSS specificity
  updateCssSpecificity();

  // Initialize A11y sandbox
  updateA11ySandbox();

  // Initialize Script Loader
  updateLoaderStrategyPreview();
});
