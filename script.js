/* ============================================
   JavaScript — Dev Taluja Portfolio
   ============================================ */

// ---------- IST Clock ----------
function updateClock() {
    const clockEl = document.getElementById('clock-time');
    if (!clockEl) return;

    const now = new Date();
    // IST is UTC+5:30
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const ist = new Date(utc + 5.5 * 3600000);

    const hours = ist.getHours().toString().padStart(2, '0');
    const minutes = ist.getMinutes().toString().padStart(2, '0');
    clockEl.textContent = `${hours}:${minutes}`;
}

updateClock();
setInterval(updateClock, 10000); // Update every 10 seconds

// ---------- Scroll Reveal ----------
function initScrollReveal() {
    const sections = document.querySelectorAll('.content-section');

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.15,
            rootMargin: '0px 0px -40px 0px',
        }
    );

    sections.forEach((section) => observer.observe(section));
}

// ---------- Active Nav Link ----------
function setActiveNavLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach((link) => {
        link.classList.remove('active');
        const href = link.getAttribute('href');
        if (
            href === currentPage ||
            (currentPage === '' && href === 'index.html') ||
            (currentPage === '/' && href === 'index.html')
        ) {
            link.classList.add('active');
        }
    });
}

// ---------- Smooth section stagger on load ----------
function staggerSections() {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach((section, i) => {
        section.style.transitionDelay = `${i * 100}ms`;
    });
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
    initScrollReveal();
    setActiveNavLink();
    staggerSections();
});
