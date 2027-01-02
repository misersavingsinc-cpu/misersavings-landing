#!/usr/bin/env node
/**
 * scripts/build-blog.js — Miser blog markdown→HTML pipeline.
 *
 * Reads blog-posts/*.md, renders each to blog/<slug>.html, regenerates
 * blog/index.html, and updates the blog URLs in sitemap.xml
 * (non-blog URLs are preserved).
 *
 * Usage:
 *   npm install         # one-time, installs marked + gray-matter
 *   npm run blog        # rebuild all posts + index + sitemap
 *
 * Frontmatter schema (blog-posts/*.md):
 *   ---
 *   slug:        url-slug-with-dashes      (required, becomes blog/<slug>.html)
 *   title:       Post title with *emphasis* (required; markdown emphasis renders as <em>)
 *   description: Short SEO/social blurb     (required, used in <meta> and listing)
 *   date:        2026-05-17                 (required, ISO YYYY-MM-DD)
 *   category:    Behavioral                 (required, shown as eyebrow + listing tag)
 *   author:      Gardar Stefansson, founder (optional, default below)
 *   readTime:    6                          (optional, auto-computed from word count)
 *   next:        slug-of-next-post          (optional, controls "Read next" link)
 *   ---
 *
 * Pull quotes:   use a markdown blockquote ("> ...")
 * Callouts:      use a raw HTML <div class="callout">...</div> block
 * Tables:        use GitHub-flavoured markdown with alignment (:---:, ---:, etc.)
 */

const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');
const { marked } = require('marked');

const ROOT = path.join(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'blog-posts');
const BLOG_DIR = path.join(ROOT, 'blog');
const SITEMAP = path.join(ROOT, 'sitemap.xml');
const TODAY = new Date().toISOString().slice(0, 10);

const DEFAULT_AUTHOR = 'Magdalena, co-founder and CEO';
const SITE_URL = 'https://misersavings.com';
const OG_IMAGE = `${SITE_URL}/og-image-v2.png`;
const GA_ID = 'G-76HDNX2NG5';

// ── marked renderer extensions ─────────────────────────────────────────────
// Make blockquotes render as the site's pull-quote pattern (single <blockquote>
// with .pull-quote class so we keep semantics, but CSS handles the styling).
const renderer = new marked.Renderer();
const origTable = renderer.table.bind(renderer);
renderer.blockquote = function (quote) {
  return `<blockquote class="pull-quote">${quote.trim()}</blockquote>\n`;
};
marked.setOptions({ renderer, gfm: true, breaks: false });

// ── Read posts ────────────────────────────────────────────────────────────
// Store badges after every post (2026-11-28 UX review: posts ended with no way to get the app).
const GET_APP_BLOCK = "  <div class=\"post-cta\"><section class=\"get-app\" aria-labelledby=\"get-app-h\">\n      <h2 class=\"get-app-h\" id=\"get-app-h\">Get Miser free</h2>\n      <p>iPhone and Android \u00b7 US only</p>\n      <div class=\"get-app-btns\">\n        <a class=\"store-btn\" href=\"https://apps.apple.com/us/app/id6763827599\" rel=\"noopener\"><svg class=\"sb-logo\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701\"/></svg><span class=\"sb-text\"><span class=\"sb-small\">Download on the</span> <span class=\"sb-big\">App Store</span></span></a>\n        <a class=\"store-btn\" href=\"https://play.google.com/store/apps/details?id=com.misersavings.app\" rel=\"noopener\"><svg class=\"sb-logo\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path fill=\"#FBBC04\" d=\"M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594z\"/><path fill=\"#4285F4\" d=\"M1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924z\"/><path fill=\"#34A853\" d=\"M13.544 10.989l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973z\"/><path fill=\"#EA4335\" d=\"M13.544 13.056l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z\"/></svg><span class=\"sb-text\"><span class=\"sb-small\">Get it on</span> <span class=\"sb-big\">Google Play</span></span></a>\n      </div>\n    </section></div>\n";

// Posts about quitting a habit set `store: quit` in their front matter, so
// their buttons open the quit pages: Apple's "Quit it. Pocket it." custom
// product page and Google Play's `quit` custom store listing.
const APP_STORE_URL = 'https://apps.apple.com/us/app/id6763827599';
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.misersavings.app';
const APP_STORE_QUIT_URL = 'https://apps.apple.com/us/app/miser-skip-save/id6763827599?ppid=c259e5b3-999f-4a68-a8f0-5a0590360d69';
const PLAY_QUIT_URL = PLAY_URL + '&amp;listing=quit';
function getAppBlock(post) {
  if (post.store !== 'quit') return GET_APP_BLOCK;
  return GET_APP_BLOCK
    .replace(`href="${APP_STORE_URL}"`, `href="${APP_STORE_QUIT_URL}"`)
    .replace(`href="${PLAY_URL}"`, `href="${PLAY_QUIT_URL}"`);
}

// Email signup at the end of every post. Posts to the same Apps Script
// endpoint as the homepage form; logic in /assets/blog-signup.js.
const SIGNUP_BLOCK = `
  <aside class="blog-signup" id="bsBox" aria-labelledby="bsHead">
    <h2 class="bs-h" id="bsHead">Get the next post by email</h2>
    <p class="bs-sub">New posts and the occasional product update. No deals, no spam.</p>
    <form class="bs-form" id="bsForm" novalidate aria-labelledby="bsHead">
      <input type="email" id="bsEmail" placeholder="you@wherever.com" aria-label="Email address" autocomplete="email" aria-required="true" data-clarity-mask="True">
      <button type="submit">Subscribe</button>
    </form>
    <div class="cf-turnstile" data-sitekey="0x4AAAAAADI-7AAFbI8rEn4D" data-callback="onTurnstileSuccess" data-error-callback="onTurnstileError" data-expired-callback="onTurnstileExpired" data-theme="light" data-action="waitlist" data-appearance="interaction-only"></div>
    <p class="bs-foot">Unsubscribe anytime. By subscribing, you agree to our <a href="/terms.html">Terms</a> and <a href="/privacy.html">Privacy Policy</a>.</p>
    <div class="bs-error" id="bsError" role="alert" aria-live="assertive"></div>
    <div class="bs-success" id="bsSuccess" role="status" aria-live="polite">You're subscribed. The next post goes to <span id="bsEmailEcho"></span>.</div>
  </aside>
`;

function loadPosts() {
  if (!fs.existsSync(POSTS_DIR)) {
    throw new Error(`blog-posts/ directory not found at ${POSTS_DIR}`);
  }
  return fs.readdirSync(POSTS_DIR)
    .filter(f => f.endsWith('.md') && !f.startsWith('_') && f.toLowerCase() !== 'readme.md')
    .map(f => {
      const raw = fs.readFileSync(path.join(POSTS_DIR, f), 'utf-8');
      const { data, content } = matter(raw);
      // Drafts: set `draft: true` in frontmatter to keep a post out of the build.
      if (data.draft === true) return null;
      const required = ['slug', 'title', 'description', 'date', 'category'];
      for (const k of required) {
        if (!data[k]) throw new Error(`${f}: missing required frontmatter field "${k}"`);
      }
      const wordCount = content.split(/\s+/).filter(Boolean).length;
      // gray-matter (via js-yaml) auto-parses ISO date strings into JS Date
      // objects. Coerce back to "YYYY-MM-DD" string regardless of input shape.
      const dateStr = data.date instanceof Date
        ? data.date.toISOString().slice(0, 10)
        : String(data.date).slice(0, 10);
      return {
        slug:        data.slug,
        title:       data.title,
        seoTitle:    data.seoTitle || null,   // optional shorter <title> for search results
        description: data.description,
        date:        dateStr,
        category:    data.category,
        author:      data.author || DEFAULT_AUTHOR,
        readTime:    data.readTime || Math.max(1, Math.round(wordCount / 250)),
        next:        data.next || null,
        store:       data.store === 'quit' ? 'quit' : null, // 'quit': CTA opens the quit store pages
        body:        content,
        sourceFile:  f,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

// ── Helpers ───────────────────────────────────────────────────────────────
function renderInline(md) {
  return marked.parseInline(md);
}
function dateLong(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC'
  });
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}
function escapeAttr(s) {
  // For double-quoted HTML attributes — same as escapeHtml minus single-quote
  return escapeHtml(s);
}

// ── Shared partials ───────────────────────────────────────────────────────
function navHtml() {
  return `<nav>
  <a class="nav-wm" href="../index.html"><span role="img" aria-label="Miser home">mı<span class="d">$</span>er</span></a>
  <ul class="nav-links">
    <li><a href="../index.html#how">How it works</a></li>
    <li><a href="../index.html#quit">Quit</a></li>
    <li><a href="../index.html#groups">Groups</a></li>
    <li><a href="../pricing.html">Pricing</a></li>
    <li><a href="../habit-cost.html">Habit cost</a></li>
    <li><a href="index.html" class="active">Blog</a></li>
  </ul>
  <a class="nav-cta" href="../index.html#download">Get the app</a>
</nav>`;
}
function footerHtml() {
  return `<footer>
  <div class="footer-inner">
    <div class="footer-wm" role="img" aria-label="Miser">mı<span class="d">$</span>er</div>
    <div class="footer-links-row">
      <a href="../index.html">Home</a>
      <a href="../index.html#how">How it works</a>
      <a href="../index.html#quit">Quit</a>
      <a href="../index.html#groups">Groups</a>
      <a href="../pricing.html">Pricing</a>
      <a href="index.html">Blog</a>
      <a href="../faq.html">FAQ</a>
      <a href="../about.html">About</a>
      <a href="../terms.html">Terms</a>
      <a href="../privacy.html">Privacy</a>
      <a href="../accessibility.html">Accessibility</a>
    </div>
    <div class="footer-links-row" role="group" aria-label="Follow Miser">
      <a href="https://www.instagram.com/misersavings/" rel="me noopener" target="_blank">Instagram @misersavings</a>
      <a href="https://www.tiktok.com/@misersavings" rel="me noopener" target="_blank">TikTok @misersavings</a>
      <a href="https://x.com/misersavings" rel="me noopener" target="_blank">X @misersavings</a>
    </div>
    <div class="footer-copy">
      © <span>2027</span><script>document.currentScript.previousElementSibling.textContent=new Date().getFullYear()</script> MiserSavings Inc. · 5000 Plaza on the Lake, Suite 100 - #4030, Austin, TX 78746 · mı$er is a financial technology company, not a bank.
    </div>
  </div>
</footer>`;
}
function gaHtml() {
  return `<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin>
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '${GA_ID}');
</script>

<!-- Microsoft Clarity — wwpbwo490v -->
<script type="text/javascript">
  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", "wwpbwo490v");
</script>`;
}
function faviconsHtml() {
  return `<link rel="icon" href="../favicon.ico" sizes="any">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../apple-touch-icon.png">
<link rel="manifest" href="../site.webmanifest">`;
}

// ── Post template ─────────────────────────────────────────────────────────
function renderPost(post, nextPost) {
  const titlePlain = post.title.replace(/[*_`]/g, '');
  const titleHtml = renderInline(post.title);
  const bodyHtml = marked.parse(post.body)
    .replace(/<table>/g, '<div class="table-scroll" tabindex="0" role="region" aria-label="Table, scrollable horizontally"><table>')
    .replace(/<\/table>/g, '</table></div>');
  const url = `${SITE_URL}/blog/${post.slug}.html`;

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: titlePlain,
    description: post.description,
    image: OG_IMAGE,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Person', name: post.author.split(',')[0].trim() },
    publisher: {
      '@type': 'Organization',
      name: 'Miser',
      url: SITE_URL + '/',
      logo: { '@type': 'ImageObject', url: OG_IMAGE }
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url }
  });

  const nextBlock = nextPost ? `
  <div class="post-next">
    <div class="post-next-label">Read next</div>
    <a href="${nextPost.slug}.html">${escapeHtml(nextPost.title.replace(/[*_`]/g, ''))} →</a>
  </div>` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escapeHtml(post.seoTitle || titlePlain)} · Miser</title>
<meta name="description" content="${escapeAttr(post.description)}">
<link rel="canonical" href="${url}">

<meta property="og:title" content="${escapeAttr(titlePlain)}">
<meta property="og:description" content="${escapeAttr(post.description)}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:url" content="${url}">
<meta property="og:type" content="article">
<meta property="article:published_time" content="${post.date}T09:00:00-05:00">
<meta property="article:author" content="${escapeAttr(post.author.split(',')[0].trim())}">
<meta property="article:section" content="${escapeAttr(post.category)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1C3D2B">

${faviconsHtml()}
<link rel="stylesheet" href="blog.css">
<link rel="stylesheet" href="/assets/get-app.css?v=2">

${gaHtml()}

<script type="application/ld+json">
${jsonLd}
</script>
<link rel="stylesheet" href="/assets/site-fixes.css?v=7">
<script src="/assets/nav-fold.js" defer></script>
<script src="/assets/blog-signup.js?v=1" defer></script>
<link rel="dns-prefetch" href="https://challenges.cloudflare.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap">
<link rel="stylesheet" href="/assets/site-look.css?v=4">
</head>
<body>

<a class="skip" href="#main">Skip to main content</a>
${navHtml()}
<main id="main">

<section class="post-hero">
  <div class="post-hero-inner">
    <a class="back-link" href="index.html">← All posts</a>
    <div class="post-eyebrow">${escapeHtml(post.category)}</div>
    <h1 class="post-h1">${titleHtml}</h1>
    <p class="post-meta">${dateLong(post.date)}<span class="sep">·</span>${post.readTime} min read<span class="sep">·</span>By ${escapeHtml(post.author)}</p>
  </div>
</section>

<section class="post-body">
  <div class="post-inner">
${bodyHtml.trim()}
  </div>
${getAppBlock(post)}${SIGNUP_BLOCK}${nextBlock}
</section>

</main>

${footerHtml()}

</body>
</html>
`;
}

// ── Listing template ──────────────────────────────────────────────────────
function renderListing(posts) {
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'The Miser Blog',
    description: 'Essays on saving, spending, and the friction in between.',
    url: SITE_URL + '/blog/',
    publisher: {
      '@type': 'Organization',
      '@id': SITE_URL + '/#organization',
      name: 'Miser',
      url: SITE_URL + '/'
    }
  });

  const rows = posts.map(p => {
    const titlePlain = p.title.replace(/[*_`]/g, '');
    return `    <a class="post-row" href="${p.slug}.html">
      <div class="post-row-meta">${dateLong(p.date)}<span class="sep">·</span>${p.readTime} min read<span class="sep">·</span>${escapeHtml(p.category)}</div>
      <h2 class="post-row-title">${escapeHtml(titlePlain)}</h2>
      <p class="post-row-desc">${escapeHtml(p.description)}</p>
      <span class="post-arrow">Read →</span>
    </a>`;
  }).join('\n\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Blog · Miser</title>
<meta name="description" content="Essays on saving, spending, and the friction in between. Plain talk about why most personal-finance advice fails, and what actually changes behavior.">
<link rel="canonical" href="${SITE_URL}/blog/">

<meta property="og:title" content="The Miser Blog">
<meta property="og:description" content="Essays on saving, spending, and the friction in between.">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:url" content="${SITE_URL}/blog/">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1C3D2B">

${faviconsHtml()}
<link rel="stylesheet" href="blog.css">

${gaHtml()}

<script type="application/ld+json">
${jsonLd}
</script>
<link rel="stylesheet" href="/assets/site-fixes.css?v=7">
<script src="/assets/nav-fold.js" defer></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,800&display=swap">
<link rel="stylesheet" href="/assets/site-look.css?v=4">
</head>
<body>

<a class="skip" href="#main">Skip to main content</a>
${navHtml()}
<main id="main">

<section class="blog-hero">
  <div class="blog-hero-inner">
    <div class="blog-eyebrow">Blog</div>
    <h1 class="blog-h1">Notes on saving, spending, and the <em>friction</em> in between.</h1>
    <p class="blog-lede">Most personal-finance advice fails because it asks for the wrong kind of decision at the wrong moment. We write about what actually changes behavior, and what doesn't.</p>
  </div>
</section>

<section class="blog-body">
  <div class="blog-inner">

${rows}

  </div>

  <div class="blog-cta">
    <div class="blog-cta-text">
      <strong>Miser is on the App Store and Google Play.</strong>
      Free to download. Skip it, log it, and the money lands in your own savings.
    </div>
    <a class="nav-cta" href="../index.html#download">Get the app</a>
  </div>
</section>

</main>

${footerHtml()}

</body>
</html>
`;
}

// ── Sitemap update ────────────────────────────────────────────────────────
function updateSitemap(posts) {
  let xml = fs.readFileSync(SITEMAP, 'utf-8');
  // Strip all existing blog URLs (the index + posts) so we regenerate cleanly.
  xml = xml.replace(/\s*<url>\s*<loc>https:\/\/misersavings\.com\/blog\/[^<]*<\/loc>[\s\S]*?<\/url>/g, '');

  const blogBlock = [
    `  <url>
    <loc>${SITE_URL}/blog/</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`,
    ...posts.map(p => `  <url>
    <loc>${SITE_URL}/blog/${p.slug}.html</loc>
    <lastmod>${p.date}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`)
  ].join('\n');

  xml = xml.replace(/<\/urlset>\s*$/, `${blogBlock}\n</urlset>\n`);
  fs.writeFileSync(SITEMAP, xml);
}

// ── Prune stale HTML ──────────────────────────────────────────────────────
// Delete any blog/<slug>.html that no longer has a matching posts/<slug>.md.
// Keeps blog/index.html (the listing) and blog/blog.css always. Run after we
// generate the current set so the live site stays in sync when a post is
// removed or renamed.
function pruneStaleHtml(validSlugs) {
  const removed = [];
  for (const f of fs.readdirSync(BLOG_DIR)) {
    if (!f.endsWith('.html')) continue;
    if (f === 'index.html') continue;
    const slug = f.slice(0, -5); // strip .html
    if (!validSlugs.has(slug)) {
      fs.unlinkSync(path.join(BLOG_DIR, f));
      removed.push(f);
    }
  }
  return removed;
}

// ── Main ──────────────────────────────────────────────────────────────────
function main() {
  if (!fs.existsSync(BLOG_DIR)) fs.mkdirSync(BLOG_DIR, { recursive: true });
  const posts = loadPosts();
  if (posts.length === 0) {
    console.log('No posts found in blog-posts/. Nothing to build.');
    return;
  }

  // Build the "Read next" link.
  // Priority: 1) frontmatter `next:` if it resolves, 2) next-in-time wrap-around.
  // A dangling `next:` (post deleted/renamed) silently falls back so every
  // post always has a "Read next" — never an empty bottom.
  const bySlug = Object.fromEntries(posts.map(p => [p.slug, p]));
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    const fallback = posts[(i + 1) % posts.length];
    const resolved = p.next ? bySlug[p.next] : null;
    if (p.next && !resolved) {
      console.warn(`  ! ${p.slug}: next: "${p.next}" not found — falling back to next-in-time`);
    }
    const nextPost = resolved || fallback;
    const html = renderPost(p, nextPost && nextPost.slug !== p.slug ? nextPost : null);
    fs.writeFileSync(path.join(BLOG_DIR, `${p.slug}.html`), html);
    console.log(`  ✓ blog/${p.slug}.html`);
  }

  fs.writeFileSync(path.join(BLOG_DIR, 'index.html'), renderListing(posts));
  console.log(`  ✓ blog/index.html  (${posts.length} posts)`);

  updateSitemap(posts);
  console.log(`  ✓ sitemap.xml      (blog URLs refreshed)`);

  const removed = pruneStaleHtml(new Set(posts.map(p => p.slug)));
  for (const f of removed) {
    console.log(`  ✗ blog/${f}        (stale, removed)`);
  }

  console.log(`\nDone. Built ${posts.length} post${posts.length === 1 ? '' : 's'} at ${TODAY}${removed.length ? ` (pruned ${removed.length} stale file${removed.length === 1 ? '' : 's'})` : ''}.`);
}

try {
  main();
} catch (err) {
  console.error('Build failed:', err.message);
  process.exit(1);
}
