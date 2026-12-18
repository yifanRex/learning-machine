const tokenData = {
  light: {
    'Canvas and surfaces': [
      ['--bg-canvas', '#F7F5F0', 'Primary linen canvas'],
      ['--bg-secondary', '#EFECE6', 'Secondary warm surface'],
      ['--bg-pod', '#FFFFFF', 'Raised input and card surface'],
      ['--bg-hover', '#E7E3DB', 'Hover surface']
    ],
    'Text': [
      ['--text-primary', '#121212', 'Primary ink'],
      ['--text-secondary', '#5A5854', 'Secondary copy'],
      ['--text-muted', '#9E9B95', 'Metadata and hints']
    ],
    'Hairlines': [
      ['--hairline', 'rgba(18, 18, 18, 0.09)', 'Quiet separator'],
      ['--hairline-strong', 'rgba(18, 18, 18, 0.18)', 'Input and control border']
    ],
    'Suprematist accents': [
      ['--sup-vermilion', '#D9381E', 'Learn, urgency and revision'],
      ['--sup-ultramarine', '#1B365D', 'Learned, verification and links'],
      ['--sup-ochre', '#D48C28', 'Inference and uncertain material'],
      ['--sup-ink', '#121212', 'Structural black']
    ],
    'Effects': [
      ['--pod-shadow', '0 8px 28px rgba(18, 18, 18, 0.05)', 'Floating pod shadow']
    ]
  },
  dark: {
    'Canvas and surfaces': [
      ['--bg-canvas', '#0E0E10', 'Obsidian theater canvas'],
      ['--bg-secondary', '#161619', 'Secondary dark surface'],
      ['--bg-pod', '#1E1E22', 'Raised pod surface'],
      ['--bg-hover', '#242429', 'Hover surface']
    ],
    'Text': [
      ['--text-primary', '#F2EFE9', 'Primary light ink'],
      ['--text-secondary', '#9E9B95', 'Secondary copy'],
      ['--text-muted', '#5A5854', 'Metadata and hints']
    ],
    'Hairlines': [
      ['--hairline', 'rgba(242, 239, 233, 0.08)', 'Quiet separator'],
      ['--hairline-strong', 'rgba(242, 239, 233, 0.2)', 'Input and control border']
    ],
    'Suprematist accents': [
      ['--sup-vermilion', '#D9381E', 'Learn, urgency and revision'],
      ['--sup-ultramarine', '#3B68A8', 'Learned, verification and links'],
      ['--sup-ochre', '#D48C28', 'Inference and uncertain material'],
      ['--sup-ink', '#F2EFE9', 'Structural light ink']
    ],
    'Effects': [
      ['--pod-shadow', '0 12px 34px rgba(0, 0, 0, 0.45)', 'Floating pod shadow']
    ]
  }
};

let swatchTheme = 'light';
const tokenGroupsEl = document.getElementById('tokenGroups');
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyText(text, button) {
  const finish = () => {
    if (button) {
      const original = button.dataset.originalText || button.textContent;
      button.dataset.originalText = original;
      button.textContent = 'Copied';
      button.classList.add('copied');
      setTimeout(() => {
        button.textContent = original;
        button.classList.remove('copied');
      }, 1300);
    }
    toast('Copied to clipboard');
  };

  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(text).then(finish).catch(() => fallbackCopy(text, finish));
  } else {
    fallbackCopy(text, finish);
  }
}

function fallbackCopy(text, finish) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }
  area.remove();
  if (copied) {
    finish();
  } else {
    toast('Copy failed');
  }
}

function toast(message) {
  document.querySelectorAll('.toast-copy').forEach((node) => node.remove());
  const node = document.createElement('div');
  node.className = 'toast-copy';
  node.textContent = message;
  document.body.appendChild(node);
  setTimeout(() => node.remove(), 1300);
}

function renderTokens() {
  const groups = tokenData[swatchTheme];
  tokenGroupsEl.innerHTML = Object.entries(groups).map(([group, tokens]) => `
    <section class="token-group">
      <h3>${escapeHtml(group)}</h3>
      <div class="token-grid">
        ${tokens.map(([name, value, note]) => `
          <article class="token-card">
            <span class="token-swatch" style="--swatch: ${escapeHtml(value)}" aria-hidden="true"></span>
            <div><strong>${escapeHtml(name)}</strong><small>${escapeHtml(value)} · ${escapeHtml(note)}</small></div>
            <button type="button" class="copy-mini" data-copy-text="${escapeHtml(`${name}: ${value};`)}">Copy</button>
          </article>
        `).join('')}
      </div>
    </section>
  `).join('');
}

function storageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // The theme still changes for this page view when storage is unavailable.
  }
}

function applyTheme(theme) {
  root.setAttribute('data-theme', theme);
  storageSet('prism_theme', theme);
  themeLabel.textContent = theme === 'light' ? 'Dark canvas' : 'Light canvas';
}

function initTheme() {
  const stored = storageGet('prism_theme');
  const preferred = stored || 'light';
  applyTheme(preferred);
  themeToggle.addEventListener('click', () => {
    applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
  });
}

function initCopy() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-copy-text], [data-copy-snippet]');
    if (!button) return;
    const direct = button.getAttribute('data-copy-text');
    if (direct) {
      copyText(direct, button);
      return;
    }
    const id = button.getAttribute('data-copy-snippet');
    const source = document.getElementById(id);
    if (source) copyText(source.textContent.trim(), button);
  });
}

function initSwatchTheme() {
  document.querySelectorAll('[data-swatch-theme]').forEach((button) => {
    button.addEventListener('click', () => {
      swatchTheme = button.getAttribute('data-swatch-theme');
      document.querySelectorAll('[data-swatch-theme]').forEach((other) => {
        other.classList.remove('active-learn', 'active-learned');
      });
      button.classList.add(swatchTheme === 'light' ? 'active-learn' : 'active-learned');
      renderTokens();
    });
  });
}

function initDemoForms() {
  document.querySelectorAll('.component-preview form').forEach((form) => {
    form.addEventListener('submit', (event) => event.preventDefault());
  });
}

function initNavSpy() {
  const links = [...document.querySelectorAll('.gallery-nav nav a')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    });
  }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });
  sections.forEach((section) => observer.observe(section));
}

initTheme();
initCopy();
initSwatchTheme();
initDemoForms();
initNavSpy();
renderTokens();
