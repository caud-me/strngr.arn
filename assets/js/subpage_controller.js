// usage: optional standalone module that fills [data-subpage-list] containers with reachable child page links
(function () {
  const SUBPAGE_SELECTOR = '[data-subpage-list]';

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
  function buildSubpageItem(label, href) {
    const item = document.createElement('li');
    const anchor = document.createElement('a');
    anchor.setAttribute('href', href);
    anchor.textContent = label;
    item.appendChild(anchor);
    return item;
  }

  // params: container (required), bridge (required)
  function renderSubpageContainer(container, bridge) {
    let parentId = container.dataset.parentId;

    if (!parentId) {
      parentId = bridge.getCurrentPageId();
    }

    if (!parentId) {
      return;
    }

    const children = bridge.getChildPages(parentId);

    // exit cleanly when parent has zero reachable child pages
    if (children.length === 0) {
      return;
    }

    const list = document.createElement('ul');

    for (let i = 0; i < children.length; i += 1) {
      const child = children[i];
      const href = bridge.resolvePath(child.path);
      const item = buildSubpageItem(child.label, href);
      list.appendChild(item);
    }

    container.appendChild(list);
  }

  // params: none
  function mountSubpageLists() {
    const runtime = getSiteRuntime();

    if (!runtime) {
      return;
    }

    const containers = document.querySelectorAll(SUBPAGE_SELECTOR);

    if (containers.length === 0) {
      return;
    }

    const bridge = runtime.bridge;

    for (let i = 0; i < containers.length; i += 1) {
      const container = containers[i];
      renderSubpageContainer(container, bridge);
    }
  }

  document.addEventListener('DOMContentLoaded', mountSubpageLists);
})();
