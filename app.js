const API_BASE = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)
  ? 'http://localhost:5000/api'
  : '/api';

let siteContentRequest;
let portfolioName = '';

async function apiCall(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, options);
  if (!res.ok) {
    let message = `API error: ${res.status}`;
    try {
      const error = await res.json();
      message = error.error || message;
    } catch {}
    throw new Error(message);
  }
  return res.json();
}

function getSiteContent() {
  if (!siteContentRequest) siteContentRequest = apiCall('/site-content');
  return siteContentRequest;
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function safeURL(value, { relative = false, anchor = false } = {}) {
  const text = String(value ?? '').trim();
  if (anchor && /^#[\w-]+$/.test(text)) return text;
  if (relative && (/^\/(?!\/)[^\\]*$|^\.\/[^\\]*$/.test(text) && !text.includes('..'))) return text;
  try {
    const url = new URL(text);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch {
    return '';
  }
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element && value != null) element.textContent = value;
}

function setPortfolioName(name) {
  if (!name) return;
  portfolioName = String(name);
  setText('nav-brand-name', portfolioName);
  setText('footer-name', portfolioName);
  setText('footer-copyright', `© ${new Date().getFullYear()} ${portfolioName}. All rights reserved.`);
}

function setAccentHeading(id, value) {
  const heading = document.getElementById(id);
  if (!heading || value == null) return;
  const words = String(value).trim().split(/\s+/).filter(Boolean);
  heading.replaceChildren();
  if (!words.length) return;
  if (words.length > 1) heading.append(`${words.slice(0, -1).join(' ')} `);
  const accent = document.createElement('span');
  accent.className = 'text-primary';
  accent.textContent = words.at(-1);
  heading.append(accent);
}

function setStat(id, value) {
  const element = document.getElementById(id);
  if (!element || value == null) return;
  const text = String(value).trim();
  const number = Number.parseInt(text.match(/\d+/)?.[0] || '0', 10);
  element.dataset.countTo = String(number);
  element.dataset.suffix = text.replace(/^\D*\d+/, '');
  element.textContent = text;
}

function applySiteContent(content) {
  if (!content) return;
  document.title = content.page_title || document.title;
  const description = document.querySelector('meta[name="description"]');
  if (description && content.page_description) description.content = content.page_description;
  const openGraphDescription = document.querySelector('meta[property="og:description"]');
  if (openGraphDescription && content.page_description) openGraphDescription.content = content.page_description;
  const openGraphTitle = document.querySelector('meta[property="og:title"]');
  if (openGraphTitle && content.page_title) openGraphTitle.content = content.page_title;

  setPortfolioName(portfolioName || 'Mark Otwane');
  setText('footer-tagline', content.footer_tagline);
  setText('footer-credit', content.footer_credit_label);
  const creditLink = document.getElementById('footer-credit');
  if (creditLink) {
    const creditUrl = safeURL(content.footer_credit_url);
    if (creditUrl) creditLink.href = creditUrl;
    else creditLink.removeAttribute('href');
    creditLink.classList.toggle('hidden', !content.footer_credit_label);
  }

  const photo = document.getElementById('hero-photo');
  const imageURL = safeURL(content.profile_image_url, { relative: true });
  if (photo && imageURL) photo.src = imageURL;

  for (const [id, labelKey, urlKey] of [
    ['hero-primary-link', 'hero_primary_label', 'hero_primary_url'],
    ['hero-secondary-link', 'hero_secondary_label', 'hero_secondary_url'],
  ]) {
    const link = document.getElementById(id);
    if (!link) continue;
    setText(id === 'hero-primary-link' ? 'hero-primary-label' : 'hero-secondary-label', content[labelKey]);
    const url = safeURL(content[urlKey], { anchor: true });
    if (url) link.href = url;
    else link.classList.add('hidden');
  }

  const resumeLink = document.getElementById('hero-resume-link');
  const resumeURL = safeURL(content.resume_url);
  if (resumeLink) {
    setText('hero-resume-label', content.hero_resume_label);
    resumeLink.classList.toggle('hidden', !resumeURL);
    if (resumeURL) resumeLink.href = resumeURL;
  }

  setText('about-secondary-description', content.about_secondary_description);
  setText('about-facts-heading', content.about_facts_heading);
  setText('about-projects-label', content.about_projects_label);
  setText('about-experience-label', content.about_experience_label);
  setStat('about-projects-stat', content.about_projects_stat);
  setStat('about-experience-stat', content.about_experience_stat);
  setAccentHeading('philosophy-heading', content.philosophy_heading);
  setText('philosophy-paragraph-one', content.philosophy_paragraph_one);
  setText('philosophy-paragraph-two', content.philosophy_paragraph_two);

  for (const id of ['skills', 'expertise', 'education', 'projects', 'testimonials', 'contact']) {
    setAccentHeading(`${id}-heading`, content[`${id}_heading`]);
    setText(`${id}-description`, content[`${id}_description`]);
  }

  setText('projects-all-label', content.projects_all_label);
  const projectsLink = document.getElementById('projects-all-link');
  const projectsURL = safeURL(content.projects_all_url);
  if (projectsLink) {
    if (projectsURL) projectsLink.href = projectsURL;
    else projectsLink.classList.add('hidden');
  }
  setText('contact-name-label', content.contact_name_label);
  setText('contact-email-label', content.contact_email_label);
  setText('contact-message-label', content.contact_message_label);
  setText('submit-label', content.contact_submit_label);
  document.querySelector('[data-site-placeholder="contact_name_placeholder"]')?.setAttribute('placeholder', content.contact_name_placeholder || '');
  document.querySelector('[data-site-placeholder="contact_email_placeholder"]')?.setAttribute('placeholder', content.contact_email_placeholder || '');
  document.querySelector('[data-site-placeholder="contact_message_placeholder"]')?.setAttribute('placeholder', content.contact_message_placeholder || '');
  const contactFormURL = safeURL(content.contact_form_url);
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    const formCard = contactForm.parentElement;
    if (contactFormURL) {
      contactForm.action = contactFormURL;
      formCard?.classList.remove('hidden');
    } else {
      formCard?.classList.add('hidden');
    }
  }

  startQuoteRotation(content.quote_items);
}

async function loadSiteContent() {
  try {
    applySiteContent(await getSiteContent());
  } catch (error) {
    console.error('Website content API unavailable:', error);
  }
}

function startQuoteRotation(items) {
  const quoteText = document.getElementById('quote-text');
  const quotes = Array.isArray(items) ? items.filter((quote) => typeof quote === 'string' && quote.trim()) : [];
  if (!quoteText) return;
  quoteText.parentElement?.classList.toggle('hidden', !quotes.length);
  if (!quotes.length) return;
  let currentIndex = Math.floor(Math.random() * quotes.length);
  quoteText.textContent = quotes[currentIndex];
  if (quoteText.dataset.rotationStarted) return;
  quoteText.dataset.rotationStarted = 'true';
  setInterval(() => {
    if (quotes.length < 2) return;
    let nextIndex = Math.floor(Math.random() * quotes.length);
    while (nextIndex === currentIndex) nextIndex = Math.floor(Math.random() * quotes.length);
    currentIndex = nextIndex;
    quoteText.classList.add('fading');
    setTimeout(() => {
      quoteText.textContent = quotes[currentIndex];
      quoteText.classList.remove('fading');
    }, 400);
  }, 30000);
}

function renderSocialLink(item, className = 'text-on-surface-variant hover:text-primary transition-all') {
  const url = safeURL(item.url);
  if (!url) return '';
  return `<a class="${className}" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(item.platform)} profile">
    <span class="material-symbols-outlined">${escapeHTML(item.icon || 'link')}</span>
  </a>`;
}

async function loadHero() {
  try {
    const data = await apiCall('/hero');
    const name = document.getElementById('hero-name');
    if (name) {
      name.replaceChildren();
      if (data.greeting) name.append(`${data.greeting} `);
      const highlightedName = document.createElement('span');
      highlightedName.className = 'text-primary';
      highlightedName.textContent = data.name || '';
      name.append(highlightedName);
    }
    setText('hero-subtitle', [data.title, data.subtitle].filter(Boolean).join(' | '));
    setText('hero-description', data.description);
    setText('hero-tagline', data.tagline);
    setText('hero-availability-text', data.availability_text);
    document.getElementById('hero-availability')?.classList.toggle('hidden', !data.available);
    setPortfolioName(data.name);
    const photo = document.getElementById('hero-photo');
    if (photo) photo.alt = `${data.name || ''} - ${data.title || ''}`.trim();
  } catch (error) {
    console.error('Hero API unavailable:', error);
  }
}

async function loadAbout() {
  try {
    const [about, facts] = await Promise.all([apiCall('/about'), apiCall('/about/quick-facts')]);
    setAccentHeading('about-heading', about.title);
    setText('about-description', about.description);
    const list = document.getElementById('quick-facts-list');
    if (list) {
      list.innerHTML = facts.map((fact, index) => `
        <div class="flex justify-between items-center py-3 ${index < facts.length - 1 ? 'border-b border-outline-variant' : ''}">
          <span class="font-semibold text-on-surface">${escapeHTML(fact.label)}</span>
          <span class="text-on-surface-variant">${escapeHTML(fact.value)}</span>
        </div>`).join('') || '<p class="text-on-surface-variant">No quick facts have been added.</p>';
    }
  } catch (error) {
    console.error('About API unavailable:', error);
  }
}

async function loadSkills() {
  try {
    const skills = await apiCall('/skills');
    const grid = document.getElementById('skills-grid');
    if (!grid) return;
    grid.innerHTML = skills.map((skill) => `
      <div class="glass-card p-6 rounded-xl text-center flex flex-col items-center gap-3">
        <span class="material-symbols-outlined text-3xl text-primary">${escapeHTML(skill.icon || 'star')}</span>
        <span class="font-code-sm text-code-sm">${escapeHTML(skill.name)}</span>
      </div>`).join('') || '<p class="text-center text-on-surface-variant col-span-full">Skills will be added soon.</p>';
  } catch (error) {
    console.error('Skills API unavailable:', error);
  }
}

async function loadExpertise() {
  try {
    const items = await apiCall('/expertise');
    const grid = document.getElementById('expertise-grid');
    if (!grid) return;
    grid.innerHTML = items.map((item) => `
      <article class="glass-card p-8 rounded-2xl hover:-translate-y-2 transition-all">
        <div class="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6">
          <span class="material-symbols-outlined text-primary">${escapeHTML(item.icon || 'star')}</span>
        </div>
        <h3 class="text-xl font-bold mb-3">${escapeHTML(item.title)}</h3>
        <p class="text-on-surface-variant text-sm">${escapeHTML(item.description)}</p>
      </article>`).join('') || '<p class="text-center text-on-surface-variant md:col-span-2 lg:col-span-3">Expertise details will be added soon.</p>';
  } catch (error) {
    console.error('Expertise API unavailable:', error);
  }
}

function renderProjectFilters(projects, allLabel) {
  const filters = document.getElementById('project-filters');
  if (!filters) return;
  const tags = [...new Set(projects.flatMap((project) => (project.tags || []).map((tag) => tag.name).filter(Boolean)))];
  const buttons = [{ label: allLabel || 'All', value: 'all' }, ...tags.map((tag) => ({ label: tag, value: tag }))];
  filters.innerHTML = buttons.map((button, index) => `
    <button type="button" class="filter-btn px-4 py-2 rounded-full text-sm font-medium border border-outline-variant text-on-surface-variant transition-all ${index === 0 ? 'active bg-primary text-on-primary border-primary' : ''}" data-filter="${escapeHTML(button.value)}">${escapeHTML(button.label)}</button>
  `).join('');
}

async function loadProjects() {
  try {
    const [projects, content] = await Promise.all([apiCall('/projects'), getSiteContent().catch(() => ({}))]);
    const list = document.getElementById('project-list');
    if (!list) return;
    renderProjectFilters(projects, content.projects_filter_all_label);
    list.innerHTML = projects.map((project) => {
      const tags = (project.tags || []).map((tag) => tag.name).filter(Boolean);
      const imageURL = safeURL(project.image_url, { relative: true });
      const liveURL = safeURL(project.live_url);
      const sourceURL = safeURL(project.github_url);
      return `
        <article class="project-card glass-card rounded-2xl overflow-hidden flex flex-col" data-tags="${escapeHTML(tags.join(' '))}">
          <div class="project-thumb h-56 overflow-hidden relative">
            ${imageURL ? `<img class="w-full h-full object-cover" src="${escapeHTML(imageURL)}" alt="${escapeHTML(project.title)}" loading="lazy" />` : '<div class="w-full h-full flex items-center justify-center text-on-surface-variant">Project image unavailable</div>'}
            <div class="overlay absolute inset-0 bg-black/50 flex items-center justify-center gap-4">
              ${liveURL ? `<a href="${escapeHTML(liveURL)}" target="_blank" rel="noopener noreferrer" class="p-3 bg-white text-black rounded-full hover:scale-110 transition-transform" aria-label="Open ${escapeHTML(project.title)} live demo"><span class="material-symbols-outlined block">open_in_new</span></a>` : ''}
            </div>
          </div>
          <div class="p-8 flex flex-col flex-1">
            <div class="flex gap-2 mb-4 flex-wrap">${tags.map((tag) => `<span class="px-3 py-1 glass-card rounded-full text-[10px] font-mono text-primary uppercase tracking-widest">${escapeHTML(tag)}</span>`).join('')}</div>
            <h3 class="text-xl font-bold mb-3">${escapeHTML(project.title)}</h3>
            <p class="text-on-surface-variant mb-6 text-sm flex-1">${escapeHTML(project.description)}</p>
            <div class="mt-auto flex justify-between items-center">
              ${liveURL ? `<a class="text-sm font-bold text-primary hover:underline" href="${escapeHTML(liveURL)}" target="_blank" rel="noopener noreferrer">Live Demo</a>` : '<span></span>'}
              ${sourceURL ? `<a class="text-sm font-bold text-on-surface-variant hover:text-on-surface transition-colors" href="${escapeHTML(sourceURL)}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ''}
            </div>
          </div>
        </article>`;
    }).join('') || '<p class="text-center text-on-surface-variant md:col-span-2 lg:col-span-3">Projects will be added soon.</p>';
  } catch (error) {
    console.error('Projects API unavailable:', error);
  }
}

async function loadEducation() {
  const list = document.getElementById('education-list');
  if (!list) return;
  try {
    const records = await apiCall('/education');
    list.setAttribute('aria-busy', 'false');
    if (!records.length) {
      list.innerHTML = '<p class="text-on-surface-variant text-center md:col-span-2">Education details will be shared here soon.</p>';
      return;
    }
    list.innerHTML = records.map((record) => {
      const formatDate = (date) => {
        if (!date) return '';
        const parsed = new Date(`${String(date).slice(0, 10)}T00:00:00`);
        return Number.isNaN(parsed.getTime()) ? '' : new Intl.DateTimeFormat(undefined, { month: 'short', year: 'numeric' }).format(parsed);
      };
      const start = formatDate(record.start_date);
      const end = formatDate(record.end_date);
      const dateRange = start && end ? `${start} – ${end}` : start ? `${start} – Present` : end || 'Dates not provided';
      const certificateURL = record.has_certificate
        ? `${API_BASE}/education/${encodeURIComponent(record.id)}/certificate`
        : safeURL(record.certificate_url);
      return `
        <article class="glass-card rounded-2xl p-6 sm:p-8 reveal active">
          <p class="text-sm font-semibold text-primary mb-3">${escapeHTML(dateRange)}</p>
          <h3 class="text-xl font-bold mb-2">${escapeHTML(record.qualification)}</h3>
          <p class="font-semibold text-on-surface-variant">${escapeHTML(record.institution_name)}</p>
          ${record.field_of_study ? `<p class="text-sm text-on-surface-variant mt-2">${escapeHTML(record.field_of_study)}</p>` : ''}
          ${record.description ? `<p class="text-on-surface-variant mt-4">${escapeHTML(record.description)}</p>` : ''}
          ${certificateURL ? `<a class="inline-flex items-center gap-2 text-primary font-semibold hover:underline mt-5" href="${escapeHTML(certificateURL)}" target="_blank" rel="noopener noreferrer">View Certificate <span class="material-symbols-outlined text-lg">open_in_new</span></a>` : ''}
        </article>`;
    }).join('');
  } catch (error) {
    list.setAttribute('aria-busy', 'false');
    list.innerHTML = '<p class="text-on-surface-variant text-center md:col-span-2" role="alert">Education records could not be loaded. Please try again later.</p>';
    console.error('Education API unavailable:', error);
  }
}

async function loadTestimonials() {
  try {
    const [items, content] = await Promise.all([apiCall('/testimonials'), getSiteContent().catch(() => ({}))]);
    const section = document.getElementById('testimonials-section');
    if (!section) return;
    section.innerHTML = `
      <div class="max-w-container-max mx-auto px-gutter">
        <div class="text-center mb-16 reveal">
          <h2 class="font-headline-lg text-3xl sm:text-headline-lg mb-4 font-bold" id="testimonials-heading"></h2>
          <p class="text-on-surface-variant" id="testimonials-description"></p>
        </div>
        <div class="grid md:grid-cols-2 gap-stack-lg reveal">
          ${items.map((item) => `
            <blockquote class="glass-card p-8 rounded-2xl">
              <span class="material-symbols-outlined text-primary text-4xl mb-3 block material-symbols-filled">format_quote</span>
              <p class="text-on-surface-variant italic mb-4">"${escapeHTML(item.quote)}"</p>
              <footer class="font-semibold text-on-surface not-italic">— ${escapeHTML(item.client_name)}${item.company ? `, ${escapeHTML(item.company)}` : ''}</footer>
            </blockquote>`).join('') || '<p class="text-center text-on-surface-variant md:col-span-2">Testimonials will be added soon.</p>'}
        </div>
      </div>`;
    setAccentHeading('testimonials-heading', content.testimonials_heading);
    setText('testimonials-description', content.testimonials_description);
  } catch (error) {
    console.error('Testimonials API unavailable:', error);
  }
}

async function loadContact() {
  try {
    const [contact, socials] = await Promise.all([apiCall('/contact'), apiCall('/social')]);
    const list = document.getElementById('contact-social-links');
    const entries = [];
    if (contact.email) {
      entries.push(`<a class="flex items-center gap-4 group" href="mailto:${escapeHTML(contact.email)}">
        <div class="w-12 h-12 rounded-full glass-card flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined">mail</span></div>
        <div><div class="text-xs text-on-surface-variant uppercase tracking-widest font-label-caps">Email</div><div class="font-bold group-hover:text-primary transition-colors">${escapeHTML(contact.email)}</div></div>
      </a>`);
    }
    if (contact.phone) {
      entries.push(`<a class="flex items-center gap-4 group" href="tel:${escapeHTML(contact.phone)}">
        <div class="w-12 h-12 rounded-full glass-card flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined">call</span></div>
        <div><div class="text-xs text-on-surface-variant uppercase tracking-widest font-label-caps">Phone</div><div class="font-bold group-hover:text-primary transition-colors">${escapeHTML(contact.phone)}</div></div>
      </a>`);
    }
    if (contact.location) {
      entries.push(`<div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-full glass-card flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined">location_on</span></div>
        <div><div class="text-xs text-on-surface-variant uppercase tracking-widest font-label-caps">Location</div><div class="font-bold">${escapeHTML(contact.location)}</div></div>
      </div>`);
    }
    if (list) list.innerHTML = entries.join('') + socials.map((social) => {
      const url = safeURL(social.url);
      return url ? `<a class="flex items-center gap-4 group" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">
        <div class="w-12 h-12 rounded-full glass-card flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined">${escapeHTML(social.icon || 'link')}</span></div>
        <div><div class="text-xs text-on-surface-variant uppercase tracking-widest font-label-caps">${escapeHTML(social.platform)}</div><div class="font-bold group-hover:text-primary transition-colors">View profile</div></div>
      </a>` : '';
    }).join('') || '<p class="text-on-surface-variant">Contact details will be added soon.</p>';
  } catch (error) {
    console.error('Contact API unavailable:', error);
  }
}

async function loadSocials() {
  try {
    const items = await apiCall('/social');
    const heroLinks = document.getElementById('social-links');
    const footerLinks = document.getElementById('footer-social-links');
    if (heroLinks) heroLinks.innerHTML = items.map((item) => renderSocialLink(item, 'text-on-surface-variant hover:text-primary transition-all')).join('');
    if (footerLinks) footerLinks.innerHTML = items.map((item) => renderSocialLink(item, 'w-10 h-10 rounded-lg glass-card flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors')).join('');
  } catch (error) {
    console.error('Social API unavailable:', error);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadSiteContent();
  loadHero();
  loadAbout();
  loadSkills();
  loadExpertise();
  loadEducation();
  loadProjects();
  loadTestimonials();
  loadContact();
  loadSocials();
});
