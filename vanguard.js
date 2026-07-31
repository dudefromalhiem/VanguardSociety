const root = document.documentElement;
const nav = document.querySelector('.site-nav');
const revealTargets = document.querySelectorAll('.reveal');
const openSearchButtons = document.querySelectorAll('[data-open-search]');
const closeSearchButtons = document.querySelectorAll('[data-close-search]');
const searchModal = document.querySelector('[data-search-modal]');
const searchInput = document.querySelector('[data-search-input]');
const searchResults = document.querySelector('[data-search-results]');
const actionForm = document.querySelector('[data-action-form]');

const siteIndex = [
  { type: 'Page', name: 'Home', href: 'index.html', desc: 'Landing page for the society and its core links.' },
  { type: 'Page', name: 'About', href: 'about.html', desc: 'Story, mission, recognition, timeline, and downloads.' },
  { type: 'Page', name: 'Wings', href: 'wings.html', desc: 'Leadership Wing and Technical Wing overview.' },
  { type: 'Page', name: 'Events', href: 'events.html', desc: 'Upcoming events, timeline, registration, and calendar.' },
  { type: 'Page', name: 'Resources', href: 'resources.html', desc: 'Searchable library of guides, templates, and references.' },
  { type: 'Page', name: 'News', href: 'news.html', desc: 'Editorial dispatches, announcements, and articles.' },
  { type: 'Page', name: 'Projects', href: 'projects.html', desc: 'Project showcase and technical work archive.' },
  { type: 'Page', name: 'Team', href: 'team.html', desc: 'Faculty advisors, executives, and coordinators.' },
  { type: 'Page', name: 'Gallery', href: 'gallery.html', desc: 'Large-format visual archive for event coverage.' },
  { type: 'Page', name: 'Contact', href: 'contact.html', desc: 'Contact form, office details, and social links.' },
  { type: 'Section', name: 'Join the Movement', href: 'events.html', desc: 'Register for the featured event.' },
  { type: 'Section', name: 'Explore Resources', href: 'resources.html', desc: 'Browse materials and templates.' },
  { type: 'Section', name: 'Read the Dispatch', href: 'news.html', desc: 'Open the latest society updates.' }
];

function updateNav() {
  if (!nav) return;
  nav.classList.toggle('is-compact', window.scrollY > 18);
}

let selectedIndex = 0;
let currentMatches = [];

function openSearch() {
  if (!searchModal) return;
  searchModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  if (searchInput) {
    searchInput.value = '';
    renderSearch('');
    setTimeout(() => searchInput.focus(), 50);
  }
}

function closeSearch() {
  if (!searchModal) return;
  searchModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function updateSelection(shouldScroll = false) {
  const items = searchResults?.querySelectorAll('.search-result') || [];
  if (!items.length) return;
  
  if (selectedIndex < 0) selectedIndex = 0;
  if (selectedIndex >= items.length) selectedIndex = items.length - 1;

  items.forEach((item, idx) => {
    const isSelected = idx === selectedIndex;
    item.classList.toggle('is-selected', isSelected);
    if (isSelected && shouldScroll) {
      item.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });
}

function renderSearch(query = '') {
  if (!searchResults) return;
  const value = query.trim().toLowerCase();
  currentMatches = siteIndex.filter((item) => !value || `${item.type} ${item.name} ${item.desc}`.toLowerCase().includes(value));
  
  selectedIndex = 0;

  if (currentMatches.length === 0) {
    searchResults.innerHTML = `
      <div class="search-empty">
        <div class="title">No results found</div>
        <div class="sub">Try searching for pages, events, or resources.</div>
      </div>
    `;
    return;
  }

  searchResults.innerHTML = currentMatches.map((item, idx) => `
    <a class="search-result ${idx === 0 ? 'is-selected' : ''}" href="${item.href}" data-index="${idx}">
      <span class="type">${item.type}</span>
      <div class="content-wrapper">
        <div class="name">${item.name}</div>
        <div class="desc">${item.desc}</div>
      </div>
      <span class="action-hint">Jump to ↵</span>
    </a>
  `).join('');

  const items = searchResults.querySelectorAll('.search-result');
  items.forEach((item) => {
    item.addEventListener('mouseenter', () => {
      const idx = parseInt(item.getAttribute('data-index') || '0', 10);
      selectedIndex = idx;
      updateSelection(false);
    });
  });
}

function markActiveNav() {
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    const target = (link.getAttribute('href') || '').replace(/^\.\//, '');
    const active = target === currentPath;
    link.classList.toggle('is-active', active);
  });
}

function wireReveal() {
  if (!revealTargets.length) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => observer.observe(el));
}

openSearchButtons.forEach((button) => button.addEventListener('click', openSearch));
closeSearchButtons.forEach((button) => button.addEventListener('click', closeSearch));
searchModal?.addEventListener('click', (event) => {
  if (event.target === searchModal) closeSearch();
});
searchInput?.addEventListener('input', (event) => renderSearch(event.target.value));
document.addEventListener('keydown', (event) => {
  const isSearchOpen = searchModal && searchModal.getAttribute('aria-hidden') === 'false';
  const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';

  if (shortcut) {
    event.preventDefault();
    if (isSearchOpen) {
      closeSearch();
    } else {
      openSearch();
    }
    return;
  }

  if (!isSearchOpen) return;

  if (event.key === 'Escape') {
    event.preventDefault();
    closeSearch();
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    const items = searchResults?.querySelectorAll('.search-result') || [];
    if (items.length) {
      selectedIndex = (selectedIndex + 1) % items.length;
      updateSelection(true);
    }
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    const items = searchResults?.querySelectorAll('.search-result') || [];
    if (items.length) {
      selectedIndex = (selectedIndex - 1 + items.length) % items.length;
      updateSelection(true);
    }
  } else if (event.key === 'Enter') {
    const items = searchResults?.querySelectorAll('.search-result') || [];
    if (items[selectedIndex]) {
      event.preventDefault();
      const href = items[selectedIndex].getAttribute('href');
      if (href) window.location.href = href;
    }
  }
});

actionForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const target = actionForm.getAttribute('data-success-message') || 'Request submitted. Connect this form to your backend next.';
  alert(target);
  actionForm.reset();
});

window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);

updateNav();
markActiveNav();
wireReveal();
renderSearch('');
