// usage: load after blog_schema.js to render the shared site header and dark contact footer on every page
(function () {
  const HOME_FILE_PATH = 'index.html';

  // params: none
  function getRuntime() {
    if (!window.StrngrSite) {
      return null;
    }

    if (!window.StrngrSite.schema) {
      return null;
    }

    if (!window.StrngrSite.bridge) {
      return null;
    }

    return window.StrngrSite;
  }

  // params: postA (required), postB (required)
  function compareByPriorityAsc(postA, postB) {
    const priorityA = Number(postA.priority);
    const priorityB = Number(postB.priority);

    if (priorityA < priorityB) {
      return -1;
    }

    if (priorityA > priorityB) {
      return 1;
    }

    return 0;
  }

  // params: label (required), href (required), isExternal (required)
  function buildFooterLink(label, href, isExternal) {
    const anchor = document.createElement('a');
    anchor.className = 'footer-col-link';
    anchor.setAttribute('href', href);
    anchor.textContent = label;

    if (isExternal) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }

    return anchor;
  }

  // params: title (required)
  function buildFooterColumn(title) {
    const column = document.createElement('div');
    column.className = 'footer-col';

    const heading = document.createElement('p');
    heading.className = 'footer-col-title';
    heading.textContent = title;
    column.appendChild(heading);

    return column;
  }

  // params: brandText (required), homeHref (required)
  function buildSiteHeader(brandText, homeHref) {
    const header = document.createElement('header');
    header.className = 'site-nav';

    const brandLink = document.createElement('a');
    brandLink.className = 'site-nav-brand';
    brandLink.setAttribute('href', homeHref);
    brandLink.textContent = brandText;
    header.appendChild(brandLink);

    return header;
  }

  // params: runtime (required)
  function buildSiteFooter(runtime) {
    const schema = runtime.schema;
    const bridge = runtime.bridge;
    const blogSchema = runtime.blogSchema;

    const footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.setAttribute('id', 'contact');

    const inner = document.createElement('div');
    inner.className = 'footer-inner';

    const brandCol = document.createElement('div');
    brandCol.className = 'footer-brand-col';

    const brandTitle = document.createElement('p');
    brandTitle.className = 'footer-brand';
    brandTitle.textContent = schema.SITE_BRAND;
    brandCol.appendChild(brandTitle);

    const copyright = document.createElement('p');
    copyright.className = 'footer-copy';
    copyright.textContent = schema.SITE_COPYRIGHT;
    brandCol.appendChild(copyright);

    inner.appendChild(brandCol);

    const columns = document.createElement('div');
    columns.className = 'footer-columns';

    // render writing links from blogSchema when present
    if (blogSchema && blogSchema.BLOG_POSTS) {
      const writingCol = buildFooterColumn('Writing');
      const postsCopy = blogSchema.BLOG_POSTS.slice();
      postsCopy.sort(compareByPriorityAsc);

      for (let i = 0; i < postsCopy.length; i += 1) {
        const post = postsCopy[i];
        const postHref = bridge.resolvePath(post.href);
        const postLabel = post.shortLabel || post.title;
        const postLink = buildFooterLink(postLabel, postHref, false);
        writingCol.appendChild(postLink);
      }

      columns.appendChild(writingCol);
    }

    // render social links from site_schema
    if (schema.SITE_SOCIALS && schema.SITE_SOCIALS.length > 0) {
      const socialsCol = buildFooterColumn('Socials');

      for (let j = 0; j < schema.SITE_SOCIALS.length; j += 1) {
        const social = schema.SITE_SOCIALS[j];
        const socialLink = buildFooterLink(social.label, social.href, social.external);
        socialsCol.appendChild(socialLink);
      }

      columns.appendChild(socialsCol);
    }

    const siteCol = buildFooterColumn('Site');
    const homeHref = bridge.resolvePath(HOME_FILE_PATH);
    const homeLink = buildFooterLink('home', homeHref, false);
    siteCol.appendChild(homeLink);
    columns.appendChild(siteCol);

    inner.appendChild(columns);
    footer.appendChild(inner);
    return footer;
  }

  // params: none
  function mountShell() {
    const runtime = getRuntime();

    if (!runtime) {
      return;
    }

    if (!document.body) {
      return;
    }

    const bridge = runtime.bridge;
    const schema = runtime.schema;
    const homeHref = bridge.resolvePath(HOME_FILE_PATH);

    const existingHeader = document.querySelector('header.site-nav');

    if (!existingHeader) {
      const header = buildSiteHeader(schema.SITE_BRAND, homeHref);
      const firstChild = document.body.firstChild;
      document.body.insertBefore(header, firstChild);
    }

    const existingFooter = document.querySelector('footer.site-footer');

    if (!existingFooter) {
      const footer = buildSiteFooter(runtime);
      document.body.appendChild(footer);
    }
  }

  document.addEventListener('DOMContentLoaded', mountShell);
})();
