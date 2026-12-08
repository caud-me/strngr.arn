// usage: load after graph_bridge.js to mount site footer and breadcrumb trail without link injection
(function () {
  const FOOTER_ROLE = 'contentinfo';
  const FOOTER_LABEL = 'site footer';
  const BREADCRUMB_LABEL = 'breadcrumb';
  const BREADCRUMB_SEPARATOR = ' → ';
  const WRAPPER_CLASS = 'parent-wrapper';

  // params: none
  function getSiteRuntime() {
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

  // params: label (required), href (required)
  function buildLinkItem(label, href) {
    const item = document.createElement('li');
    const anchor = document.createElement('a');
    anchor.setAttribute('href', href);
    anchor.textContent = label;
    item.appendChild(anchor);
    return item;
  }

  // params: bridge (required), pageId (required)
  function buildBreadcrumbNav(bridge, pageId) {
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', BREADCRUMB_LABEL);

    const list = document.createElement('ol');
    const trail = bridge.getBreadcrumbTrail(pageId);

    for (let i = 0; i < trail.length; i += 1) {
      const crumb = trail[i];
      const isLast = i === trail.length - 1;

      if (isLast) {
        const currentItem = document.createElement('li');
        currentItem.setAttribute('aria-current', 'page');
        currentItem.textContent = crumb.label;
        list.appendChild(currentItem);
      } else {
        const href = bridge.resolvePath(crumb.path);
        const linkItem = buildLinkItem(crumb.label, href);
        list.appendChild(linkItem);

        const separator = document.createElement('span');
        separator.setAttribute('aria-hidden', 'true');
        separator.textContent = BREADCRUMB_SEPARATOR;
        list.appendChild(separator);
      }
    }

    nav.appendChild(list);
    return nav;
  }

  // params: bridge (required)
  function buildFooterLinks(bridge) {
    const list = document.createElement('ul');
    const footerPages = bridge.getFooterPages();

    for (let i = 0; i < footerPages.length; i += 1) {
      const page = footerPages[i];
      const href = bridge.resolvePath(page.path);
      const item = buildLinkItem(page.label, href);
      list.appendChild(item);
    }

    return list;
  }

  // params: none
  function mountFooter() {
    const runtime = getSiteRuntime();

    if (!runtime) {
      return;
    }

    if (!document.body) {
      return;
    }

    const schema = runtime.schema;
    const bridge = runtime.bridge;
    const currentPageId = bridge.getCurrentPageId();

    const footer = document.createElement('footer');
    footer.setAttribute('role', FOOTER_ROLE);
    footer.setAttribute('aria-label', FOOTER_LABEL);

    const wrapper = document.createElement('div');
    wrapper.className = WRAPPER_CLASS;

    const breadcrumbNav = buildBreadcrumbNav(bridge, currentPageId);
    wrapper.appendChild(breadcrumbNav);

    const footerLinks = buildFooterLinks(bridge);
    wrapper.appendChild(footerLinks);

    const versionTag = document.createElement('small');
    versionTag.textContent = schema.SITE_VERSION;
    wrapper.appendChild(versionTag);

    footer.appendChild(wrapper);
    document.body.appendChild(footer);
  }

  document.addEventListener('DOMContentLoaded', mountFooter);
})();
