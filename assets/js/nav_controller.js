// usage: load after graph_bridge.js to mount primary and secondary navigation bars without link injection
(function () {
  const NAV_ROLE = 'navigation';
  const PRIMARY_LABEL = 'primary navigation';
  const SECONDARY_LABEL = 'secondary navigation';
  const WRAPPER_CLASS = 'parent-wrapper';
  const MAIN_LEVEL_KEY = 'main';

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

  // params: schema (required), bridge (required)
  function findRootPage(schema, bridge) {
    const pages = bridge.getReachablePages();

    for (let i = 0; i < pages.length; i += 1) {
      const page = pages[i];

      if (page.id === schema.ROOT_PAGE_ID) {
        return page;
      }
    }

    return null;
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

  // params: schema (required), bridge (required)
  function buildPrimaryNav(schema, bridge) {
    const nav = document.createElement('nav');
    nav.setAttribute('role', NAV_ROLE);
    nav.setAttribute('aria-label', PRIMARY_LABEL);

    const wrapper = document.createElement('div');
    wrapper.className = WRAPPER_CLASS;

    const rootPage = findRootPage(schema, bridge);
    let rootHref = 'index.html';

    if (rootPage) {
      rootHref = bridge.resolvePath(rootPage.path);
    } else {
      rootHref = bridge.resolvePath('index.html');
    }

    const brandLink = document.createElement('a');
    brandLink.setAttribute('href', rootHref);
    brandLink.textContent = schema.SITE_BRAND;
    wrapper.appendChild(brandLink);

    const list = document.createElement('ul');
    const navPages = bridge.getNavPages();

    for (let i = 0; i < navPages.length; i += 1) {
      const page = navPages[i];
      const href = bridge.resolvePath(page.path);
      const item = buildLinkItem(page.label, href);
      list.appendChild(item);
    }

    wrapper.appendChild(list);
    nav.appendChild(wrapper);
    return nav;
  }

  // params: mainElement (required)
  function buildSecondaryNav(mainElement) {
    const nav = document.createElement('nav');
    nav.setAttribute('role', NAV_ROLE);
    nav.setAttribute('aria-label', SECONDARY_LABEL);

    const wrapper = document.createElement('div');
    wrapper.className = WRAPPER_CLASS;

    const titleLink = document.createElement('a');
    titleLink.setAttribute('href', window.location.pathname);
    titleLink.textContent = document.title;
    wrapper.appendChild(titleLink);

    const list = document.createElement('ul');
    const sections = mainElement.querySelectorAll('section[id]');

    for (let i = 0; i < sections.length; i += 1) {
      const section = sections[i];
      const sectionId = section.id;
      const ariaLabel = section.getAttribute('aria-label');
      let label = sectionId;

      if (ariaLabel) {
        label = ariaLabel;
      }

      const anchorHref = '#' + sectionId;
      const item = buildLinkItem(label, anchorHref);
      list.appendChild(item);
    }

    wrapper.appendChild(list);
    nav.appendChild(wrapper);
    return nav;
  }

  // params: none
  function mountNavigation() {
    const runtime = getSiteRuntime();

    if (!runtime) {
      return;
    }

    if (!document.body) {
      return;
    }

    const schema = runtime.schema;
    const bridge = runtime.bridge;
    const primaryNav = buildPrimaryNav(schema, bridge);
    const firstBodyChild = document.body.firstChild;

    // place primary nav at start of body
    document.body.insertBefore(primaryNav, firstBodyChild);

    const mainElement = document.querySelector('main');

    if (!mainElement) {
      return;
    }

    const level = document.body.dataset.level;
    let isMainLevel = false;

    if (level) {
      isMainLevel = level.includes(MAIN_LEVEL_KEY);
    }

    // skip secondary nav on main landing page
    if (isMainLevel) {
      return;
    }

    const secondaryNav = buildSecondaryNav(mainElement);
    const firstMainChild = mainElement.firstChild;
    mainElement.insertBefore(secondaryNav, firstMainChild);
  }

  document.addEventListener('DOMContentLoaded', mountNavigation);
})();
