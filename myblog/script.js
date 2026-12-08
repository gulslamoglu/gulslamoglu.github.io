const profile = PORTFOLIO.profile;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

function renderSocialLinks() {
  const heroLinks = document.querySelector("#hero-socials");
  const contactLinks = document.querySelector("#contact-links");

  heroLinks.innerHTML = profile.social.slice(0, 2).map((social) => `
    <a href="${escapeHtml(social.url)}" target="_blank" rel="noreferrer">${escapeHtml(social.label)} <span aria-hidden="true">↗</span></a>
  `).join("");

  contactLinks.innerHTML = profile.social.map((social) => `
    <a class="contact-link" href="${escapeHtml(social.url)}" ${social.url.startsWith("http") ? 'target="_blank" rel="noreferrer"' : ""}>
      <span>${escapeHtml(social.label)}</span><strong>${escapeHtml(social.shortLabel)}</strong><span aria-hidden="true">↗</span>
    </a>
  `).join("");
}

function renderSkills() {
  document.querySelector("#skills-list").innerHTML = PORTFOLIO.skills.map((group) => `
    <div class="skill-group">
      <h3>${escapeHtml(group.category)}</h3>
      <div class="skill-items">${group.items.map((skill) => `<span class="skill-chip">${escapeHtml(skill)}</span>`).join("")}</div>
    </div>
  `).join("");

  document.querySelector("#interests-list").innerHTML = profile.interests.map((interest) => `
    <span class="interest-item">${escapeHtml(interest)}</span>
  `).join("");
}

function projectTags(project) {
  return project.stack.map((item) => `<span>${escapeHtml(item)}</span>`).join("");
}

function renderFeaturedProject(project) {
  const content = `
    <div class="featured-project-art" aria-hidden="true">
      <span class="featured-project-index">01</span>
      <span class="featured-project-tech">${escapeHtml(project.stack[0] || project.category)}</span>
      <span class="featured-project-caption">${escapeHtml(project.category)}</span>
    </div>
    <div class="featured-project-copy">
      <div class="project-meta"><span>${escapeHtml(project.status)}</span></div>
      <h3>${escapeHtml(project.name)}</h3>
      <p>${escapeHtml(project.description)}</p>
      <div class="project-stack">${projectTags(project)}</div>
    </div>
    <span class="featured-project-arrow" aria-hidden="true">↗</span>
  `;

  if (project.url) {
    return `<a class="featured-project reveal-item" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer">${content}</a>`;
  }
  return `<article class="featured-project featured-project-private reveal-item">${content}</article>`;
}

function renderProject(project, index) {
  const content = `
    <span class="project-index">${String(index + 2).padStart(2, "0")}</span>
    <div class="project-content">
      <div class="project-meta"><span>${escapeHtml(project.category)} · ${escapeHtml(project.status)}</span></div>
      <h3>${escapeHtml(project.name)}</h3>
      <p>${escapeHtml(project.description)}</p>
      <div class="project-stack">${projectTags(project)}</div>
    </div>
    <span class="project-arrow" aria-hidden="true">↗</span>
  `;

  if (project.url) {
    return `<a class="project-card reveal-item" href="${escapeHtml(project.url)}" target="_blank" rel="noreferrer">${content}</a>`;
  }
  return `<article class="project-card project-card-private reveal-item">${content}</article>`;
}

function renderProjects() {
  const [featuredProject, ...otherProjects] = PORTFOLIO.projects;
  document.querySelector("#featured-project").innerHTML = featuredProject
    ? renderFeaturedProject(featuredProject)
    : "";
  document.querySelector("#projects-grid").innerHTML = otherProjects
    .map(renderProject)
    .join("");
}

function renderPostCard(post, index) {
  return `
    <a class="post-card reveal-item" href="./index.html?post=${encodeURIComponent(post.slug)}">
      <span class="post-index">${String(index + 1).padStart(2, "0")}</span>
      <div class="post-main">
        <div class="post-meta"><span>${escapeHtml(post.category)}</span><time>${escapeHtml(post.date)}</time></div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.excerpt)}</p>
      </div>
      <span class="post-reading">${escapeHtml(post.readingTime)} <b aria-hidden="true">↗</b></span>
    </a>
  `;
}

function renderPosts() {
  document.querySelector("#posts-grid").innerHTML = PORTFOLIO.posts.map(renderPostCard).join("");
}

function renderArticle(post) {
  const blocks = post.content.map((block) => {
    if (block.type === "heading") return `<h2>${escapeHtml(block.text)}</h2>`;
    if (block.type === "quote") return `<blockquote>${escapeHtml(block.text)}</blockquote>`;
    if (block.type === "list") {
      return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
    }
    return `<p>${escapeHtml(block.text)}</p>`;
  }).join("");

  document.querySelector("#home-view").hidden = true;
  const article = document.querySelector("#article-view");
  article.hidden = false;
  article.innerHTML = `
    <a class="article-back" href="./index.html#writing"><span aria-hidden="true">←</span> Tüm yazılara dön</a>
    <p class="article-meta">${escapeHtml(post.category)} <span>·</span> ${escapeHtml(post.date)} <span>·</span> ${escapeHtml(post.readingTime)}</p>
    <h1>${escapeHtml(post.title)}</h1>
    <p class="article-lede">${escapeHtml(post.excerpt)}</p>
    <div class="article-body">${blocks}</div>
  `;
  document.title = `${post.title} — ${profile.name}`;
}

function populateProfile() {
  document.querySelectorAll("[data-profile]").forEach((element) => {
    element.textContent = profile[element.dataset.profile];
  });
  document.querySelectorAll(".brand:not([aria-label]) span:last-child").forEach((element) => {
    element.textContent = profile.name;
  });
  document.querySelector(".brand[aria-label]").setAttribute("aria-label", `${profile.name} ana sayfa`);
}

function renderProfilePhoto() {
  if (!profile.profilePhoto) return;

  const image = document.querySelector("#profile-photo");
  const fallback = document.querySelector("#portrait-fallback");
  image.alt = profile.profileImageAlt || profile.name;
  image.addEventListener("load", () => {
    image.hidden = false;
    fallback.hidden = true;
  }, { once: true });
  image.addEventListener("error", () => {
    console.error(`Profil fotoğrafı yüklenemedi: ${profile.profilePhoto}`);
  }, { once: true });
  image.src = profile.profilePhoto;
}

function initializeRevealAnimations() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  const revealItems = document.querySelectorAll(
    ".about-section, .projects-section, .writing-section, .contact-section, .featured-project, .project-card, .post-card"
  );
  if (!revealItems.length) return;

  document.documentElement.classList.add("reveal-ready");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => {
    item.classList.add("reveal-item");
    observer.observe(item);
  });
}

function initializeTheme() {
  const themeSelect = document.querySelector("#theme-select");
  const allowedThemes = Array.from(themeSelect.options).map((option) => option.value);
  const initialTheme = allowedThemes.includes(PORTFOLIO.defaultTheme) ? PORTFOLIO.defaultTheme : "vibrant";

  document.body.dataset.theme = initialTheme;
  themeSelect.value = initialTheme;
  themeSelect.addEventListener("change", () => {
    document.body.dataset.theme = themeSelect.value;
  });
}

function initializePage() {
  populateProfile();
  renderSocialLinks();
  renderSkills();
  renderProjects();
  renderPosts();
  renderProfilePhoto();
  initializeTheme();
  initializeRevealAnimations();
  document.querySelector("#current-year").textContent = new Date().getFullYear();

  const requestedSlug = new URLSearchParams(window.location.search).get("post");
  const post = PORTFOLIO.posts.find((item) => item.slug === requestedSlug);
  if (post) renderArticle(post);
}

initializePage();
