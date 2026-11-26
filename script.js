/* ==========================================================================
   Dev Taluja — Portfolio Interactions
   Live IST clock · Theme toggle · Command Palette (Ctrl/Cmd+K) ·
   Project filtering · Expandable writing notes · Mailto draft composer
   ========================================================================== */

(function () {
  const EMAIL = 'brainaryexplains@gmail.com';
  const THEME_KEY = 'devtaluja_theme';

  // ---------- 1. Theme Initialization & Toggle ----------
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (_) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.innerHTML =
        theme === 'dark'
          ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
          : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    }
  }

  applyTheme(getPreferredTheme());

  // ---------- 2. Toast Feedback ----------
  let toastTimer = null;
  function showToast(message) {
    let el = document.getElementById('portfolio-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'portfolio-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label || 'Copied to clipboard');
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(label || 'Copied to clipboard');
      } catch (__) {
        showToast(text);
      }
      document.body.removeChild(ta);
    }
  }

  // ---------- 3. Live IST Clock ----------
  function updateClock() {
    const el = document.getElementById('clock-time');
    if (!el) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      el.textContent = formatted;
    } catch (_) {
      const now = new Date();
      const ist = new Date(now.getTime() + (now.getTimezoneOffset() + 330) * 60000);
      const hh = String(ist.getHours()).padStart(2, '0');
      const mm = String(ist.getMinutes()).padStart(2, '0');
      el.textContent = `${hh}:${mm}`;
    }
  }

  // ---------- 4. Command Palette (Cmd/Ctrl + K) ----------
  const COMMANDS = [
    { label: 'Home', hint: 'Page', action: () => (window.location.href = 'index.html') },
    { label: 'Projects — All Shipped Work', hint: 'Page', action: () => (window.location.href = 'projects.html') },
    { label: 'Resume & Print PDF', hint: 'Page', action: () => (window.location.href = 'resume.html') },
    { label: 'Writing & Engineering Notes', hint: 'Page', action: () => (window.location.href = 'blog.html') },
    { label: 'Contact', hint: 'Page', action: () => (window.location.href = 'contact.html') },
    { label: 'Copy Email (brainaryexplains@gmail.com)', hint: 'Action', action: () => copyText(EMAIL, 'Email copied: ' + EMAIL) },
    {
      label: 'Toggle Light / Dark Theme',
      hint: 'Action',
      action: () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
        showToast(`Switched to ${next} mode`);
      },
    },
    { label: 'Open PLASMUID (plasmuid.com)', hint: 'Live', action: () => window.open('https://plasmuid.com', '_blank', 'noopener') },
    { label: 'Open GitHub (@divyunity)', hint: 'External', action: () => window.open('https://github.com/divyunity', '_blank', 'noopener') },
    { label: 'Open LinkedIn (Dev Taluja)', hint: 'External', action: () => window.open('https://www.linkedin.com/in/devtaluja', '_blank', 'noopener') },
  ];

  function initCommandPalette() {
    const backdrop = document.createElement('div');
    backdrop.className = 'cmd-backdrop';
    backdrop.id = 'cmd-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML = `
      <div class="cmd-dialog" role="dialog" aria-modal="true" aria-label="Quick navigation">
        <div class="cmd-input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" class="cmd-input" id="cmd-input" placeholder="Jump to page, project, or action..." autocomplete="off" />
          <span class="kbd-hint">ESC</span>
        </div>
        <ul class="cmd-list" id="cmd-list"></ul>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = backdrop.querySelector('#cmd-input');
    const list = backdrop.querySelector('#cmd-list');
    let filtered = COMMANDS.slice();
    let activeIdx = 0;

    function render() {
      list.innerHTML = '';
      if (!filtered.length) {
        const empty = document.createElement('li');
        empty.className = 'cmd-item';
        empty.textContent = 'No matching commands';
        list.appendChild(empty);
        return;
      }
      filtered.forEach((cmd, idx) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmd-item' + (idx === activeIdx ? ' selected' : '');
        btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-hint">${cmd.hint}</span>`;
        btn.addEventListener('click', () => {
          closePalette();
          cmd.action();
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    function openPalette() {
      backdrop.hidden = false;
      input.value = '';
      filtered = COMMANDS.slice();
      activeIdx = 0;
      render();
      requestAnimationFrame(() => input.focus());
    }

    function closePalette() {
      backdrop.hidden = true;
    }

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = COMMANDS.filter(
        (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
      );
      activeIdx = 0;
      render();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length) activeIdx = (activeIdx + 1) % filtered.length;
        render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length) activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
        render();
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        const chosen = filtered[activeIdx];
        closePalette();
        chosen.action();
      } else if (e.key === 'Escape') {
        closePalette();
      }
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closePalette();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (backdrop.hidden) openPalette();
        else closePalette();
      } else if (e.key === 'Escape' && !backdrop.hidden) {
        closePalette();
      }
    });

    const trigger = document.getElementById('cmd-open');
    if (trigger) trigger.addEventListener('click', openPalette);
  }

  // ---------- 5. Project Category Filters ----------
  function initProjectFilters() {
    const bar = document.getElementById('project-filters');
    if (!bar) return;
    const buttons = Array.from(bar.querySelectorAll('.filter-btn'));
    const entries = Array.from(document.querySelectorAll('.project-entry[data-category]'));

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter');
        buttons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle('active', isCurrent);
          b.setAttribute('aria-pressed', String(isCurrent));
        });
        entries.forEach((entry) => {
          const cats = (entry.getAttribute('data-category') || '').split(/\s+/);
          entry.hidden = cat !== 'all' && !cats.includes(cat);
        });
      });
    });
  }

  // ---------- 6. Expandable Writing Notes ----------
  function initWritingNotes() {
    const triggers = document.querySelectorAll('.post-trigger[data-target]');
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const body = document.getElementById(targetId);
        if (!body) return;
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        body.hidden = expanded;
        const hint = btn.querySelector('.post-toggle-hint');
        if (hint) hint.textContent = expanded ? 'Read note ↓' : 'Collapse ↑';
      });
    });
  }

  // ---------- 7. Contact Mailto Composer ----------
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (form.querySelector('#name')?.value || '').trim();
      const email = (form.querySelector('#email')?.value || '').trim();
      const topic = (form.querySelector('#topic')?.value || 'Project inquiry').trim();
      const message = (form.querySelector('#message')?.value || '').trim();

      const subject = `[${topic}] from ${name || 'Website Visitor'}`;
      const bodyLines = [
        message,
        '',
        '---',
        `Name: ${name}`,
        `Reply-to: ${email}`,
      ];
      const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;
      window.location.href = mailto;
      showToast('Opening your mail app with a prefilled draft...');
    });
  }

  // ---------- Init on DOM Ready ----------
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(document.documentElement.getAttribute('data-theme') || getPreferredTheme());

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
      });
    }

    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(EMAIL, 'Copied ' + EMAIL));
    });

    const printBtn = document.getElementById('print-resume');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    updateClock();
    setInterval(updateClock, 15000);
    initCommandPalette();
    initProjectFilters();
    initWritingNotes();
    initContactForm();
  });
})();
