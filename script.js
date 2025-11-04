(function() {
  const $ = (id) => document.getElementById(id);

  const modeEl = $('mode');
  const lengthEl = $('length');
  const includeNumbersEl = $('includeNumbers');
  const includeSymbolsEl = $('includeSymbols');
  const titleCaseEl = $('titleCase');
  const resultEl = $('result');
  const generateBtn = $('generate');
  const copyBtn = $('copy');
  const themeToggle = $('themeToggle');

  const vowelClusters = ['a','e','i','o','u','ae','ai','ee','ia','io','ou'];
  const consonantClusters = ['b','c','d','f','g','h','j','k','l','m','n','p','qu','r','s','t','v','w','x','y','z','ch','sh','th','ph','dr','tr','gr','cr'];
  const symbols = '!@$%^&*_-';

  function rand(items) { return items[Math.floor(Math.random()*items.length)]; }
  function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function generateMash(length, includeNumbers, includeSymbols) {
    const base = 'asdfghjklqwertyuiopzxcvbnm';
    const numbers = includeNumbers ? '0123456789' : '';
    const syms = includeSymbols ? symbols : '';
    const chars = base + numbers + syms;
    let out = '';
    for (let i = 0; i < length; i++) out += chars[randomInt(0, chars.length - 1)];
    return out;
  }

  function generatePronounceable(length) {
    let out = '';
    let useConsonant = Math.random() > 0.5;
    while (out.length < length) {
      const next = useConsonant ? rand(consonantClusters) : rand(vowelClusters);
      out += next;
      useConsonant = !useConsonant;
    }
    return out.slice(0, length);
  }

  function generateUUIDLike() {
    const hex = 'abcdef0123456789';
    const seg = (n) => Array.from({length:n}, () => hex[randomInt(0, hex.length - 1)]).join('');
    return `${seg(8)}-${seg(4)}-${seg(4)}-${seg(4)}-${seg(12)}`;
  }

  function toTitleCase(s) {
    if (!s) return s;
    return s[0].toUpperCase() + s.slice(1);
  }

  function generate() {
    const mode = modeEl.value;
    const len = Math.max(4, Math.min(64, parseInt(lengthEl.value || '12', 10)));
    let value = '';

    if (mode === 'mash') {
      value = generateMash(len, includeNumbersEl.checked, includeSymbolsEl.checked);
    } else if (mode === 'pronounce') {
      value = generatePronounceable(len);
    } else {
      value = generateUUIDLike();
    }

    if (titleCaseEl.checked && mode !== 'uuid') value = toTitleCase(value);

    resultEl.textContent = value;
    copyBtn.disabled = value.length === 0;

    const state = new URLSearchParams({ m: mode, l: String(len), n: includeNumbersEl.checked ? '1' : '0', s: includeSymbolsEl.checked ? '1' : '0', t: titleCaseEl.checked ? '1' : '0', v: value });
    history.replaceState(null, '', `#${state.toString()}`);
  }

  function restoreFromHash() {
    const hash = location.hash.startsWith('#') ? location.hash.slice(1) : '';
    if (!hash) return;
    const p = new URLSearchParams(hash);
    if (p.get('m')) modeEl.value = p.get('m');
    if (p.get('l')) lengthEl.value = p.get('l');
    includeNumbersEl.checked = p.get('n') === '1';
    includeSymbolsEl.checked = p.get('s') === '1';
    titleCaseEl.checked = p.get('t') === '1';
    const v = p.get('v') || '';
    if (v) { resultEl.textContent = v; copyBtn.disabled = false; }
  }

  generateBtn.addEventListener('click', generate);
  copyBtn.addEventListener('click', async () => {
    const v = resultEl.textContent || '';
    if (!v) return;
    try {
      await navigator.clipboard.writeText(v);
      copyBtn.textContent = 'Copied!';
      setTimeout(() => (copyBtn.textContent = 'Copy'), 1000);
    } catch (_) {
      // Fallback
      const t = document.createElement('textarea');
      t.value = v; document.body.appendChild(t); t.select(); document.execCommand('copy'); document.body.removeChild(t);
    }
  });

  // Theme
  const THEME_KEY = 'ddf-theme';
  function applyTheme(theme) {
    if (theme === 'light') document.body.classList.add('light');
    else document.body.classList.remove('light');
  }
  function toggleTheme() {
    const current = localStorage.getItem(THEME_KEY) || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }
  themeToggle.addEventListener('click', toggleTheme);

  // Init
  applyTheme(localStorage.getItem(THEME_KEY) || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));
  restoreFromHash();
  if (!resultEl.textContent) generate();
})();
