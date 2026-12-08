// usage: load after site_schema.js to read page vertices and walk reachable links on window.StrngrSite.bridge
(function () {
  const DEFAULT_ROOT_PREFIX = '';

  // params: none
  function getSchema() {
    if (!window.StrngrSite) {
      return null;
    }

    if (!window.StrngrSite.schema) {
      return null;
    }

    return window.StrngrSite.schema;
  }

  // params: none
  function getRootPrefix() {
    if (!document.body) {
      return DEFAULT_ROOT_PREFIX;
    }

    if (!document.body.dataset) {
      return DEFAULT_ROOT_PREFIX;
    }

    const prefix = document.body.dataset.root;

    if (!prefix) {
      return DEFAULT_ROOT_PREFIX;
    }

    return prefix;
  }

  // params: relativePath (required)
  function resolvePath(relativePath) {
    if (!relativePath) {
      return DEFAULT_ROOT_PREFIX;
    }

    const prefix = getRootPrefix();
    const fullPath = prefix + relativePath;
    return fullPath;
  }

  // params: none
  function getReachablePages() {
    const schema = getSchema();

    if (!schema) {
      return [];
    }

    const pages = schema.SITE_PAGES;
    const rootId = schema.ROOT_PAGE_ID;
    const pageById = {};
    const childrenByParent = {};

    // index vertices by id and group child lists by parentId
    for (let i = 0; i < pages.length; i += 1) {
      const page = pages[i];
      pageById[page.id] = page;

      if (page.parentId) {
        if (!childrenByParent[page.parentId]) {
          childrenByParent[page.parentId] = [];
        }

        const bucket = childrenByParent[page.parentId];
        bucket.push(page);
      }
    }

    const rootPage = pageById[rootId];

    if (!rootPage) {
      return [];
    }

    const reachable = [];
    const visited = {};
    const queue = [rootPage];
    visited[rootPage.id] = true;

    // walk graph from root so unplugged subtrees stay excluded
    while (queue.length > 0) {
      const current = queue.shift();
      reachable.push(current);

      const children = childrenByParent[current.id];

      if (children) {
        for (let j = 0; j < children.length; j += 1) {
          const child = children[j];

          if (!visited[child.id]) {
            visited[child.id] = true;
            queue.push(child);
          }
        }
      }
    }

    return reachable;
  }

  // params: none
  function getNavPages() {
    const reachable = getReachablePages();
    const navPages = [];

    for (let i = 0; i < reachable.length; i += 1) {
      const page = reachable[i];

      if (page.inNav) {
        navPages.push(page);
      }
    }

    return navPages;
  }

  // params: none
  function getFooterPages() {
    const reachable = getReachablePages();
    const footerPages = [];

    for (let i = 0; i < reachable.length; i += 1) {
      const page = reachable[i];

      if (page.inFooter) {
        footerPages.push(page);
      }
    }

    return footerPages;
  }

  // params: parentId (required)
  function getChildPages(parentId) {
    if (!parentId) {
      return [];
    }

    const reachable = getReachablePages();
    const children = [];

    for (let i = 0; i < reachable.length; i += 1) {
      const page = reachable[i];

      if (page.parentId === parentId) {
        children.push(page);
      }
    }

    return children;
  }

  // params: pageId (required)
  function getBreadcrumbTrail(pageId) {
    if (!pageId) {
      return [];
    }

    const reachable = getReachablePages();
    const reachableById = {};

    for (let i = 0; i < reachable.length; i += 1) {
      const page = reachable[i];
      reachableById[page.id] = page;
    }

    if (!reachableById[pageId]) {
      return [];
    }

    const reversedTrail = [];
    const seen = {};
    let cursor = reachableById[pageId];

    // climb parent edges toward root while guarding against cycles
    while (cursor) {
      if (seen[cursor.id]) {
        return [];
      }

      seen[cursor.id] = true;
      reversedTrail.push(cursor);

      if (!cursor.parentId) {
        cursor = null;
      } else {
        cursor = reachableById[cursor.parentId];
      }
    }

    const trail = [];

    for (let j = reversedTrail.length - 1; j >= 0; j -= 1) {
      const step = reversedTrail[j];
      trail.push(step);
    }

    return trail;
  }

  // params: none
  function getCurrentPageId() {
    const schema = getSchema();
    let fallbackId = '';

    if (schema) {
      fallbackId = schema.ROOT_PAGE_ID;
    }

    if (!document.body) {
      return fallbackId;
    }

    if (!document.body.dataset) {
      return fallbackId;
    }

    const pageId = document.body.dataset.page;

    if (!pageId) {
      return fallbackId;
    }

    return pageId;
  }

  if (!window.StrngrSite) {
    window.StrngrSite = {};
  }

  window.StrngrSite.bridge = {
    getRootPrefix: getRootPrefix,
    resolvePath: resolvePath,
    getReachablePages: getReachablePages,
    getNavPages: getNavPages,
    getFooterPages: getFooterPages,
    getChildPages: getChildPages,
    getBreadcrumbTrail: getBreadcrumbTrail,
    getCurrentPageId: getCurrentPageId
  };
})();
