// usage: standalone module that mounts featured and all blog tabs plus clickable post cards inside [data-blog-feed]
(function () {
  const BLOG_FEED_SELECTOR = '[data-blog-feed]';
  const TAB_FEATURED = 'featured';
  const TAB_ALL = 'all';
  const DEFAULT_ROOT_PREFIX = '';

  // params: none
  function getBlogSchema() {
    if (!window.StrngrSite) {
      return null;
    }

    if (!window.StrngrSite.blogSchema) {
      return null;
    }

    return window.StrngrSite.blogSchema;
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
  function resolvePostHref(relativePath) {
    if (!relativePath) {
      return DEFAULT_ROOT_PREFIX;
    }

    if (window.StrngrSite && window.StrngrSite.bridge) {
      const resolved = window.StrngrSite.bridge.resolvePath(relativePath);
      return resolved;
    }

    const prefix = getRootPrefix();
    const fullPath = prefix + relativePath;
    return fullPath;
  }

  // params: postA (required), postB (required)
  function compareByDateDesc(postA, postB) {
    if (postA.date > postB.date) {
      return -1;
    }

    if (postA.date < postB.date) {
      return 1;
    }

    return 0;
  }

  // params: postA (required), postB (required)
  function compareFeatured(postA, postB) {
    const priorityA = Number(postA.priority);
    const priorityB = Number(postB.priority);

    if (priorityA < priorityB) {
      return -1;
    }

    if (priorityA > priorityB) {
      return 1;
    }

    const dateOrder = compareByDateDesc(postA, postB);
    return dateOrder;
  }

  // params: posts (required), activeTab (required)
  function getVisiblePosts(posts, activeTab) {
    if (!posts || posts.length === 0) {
      return [];
    }

    if (activeTab === TAB_ALL) {
      const allSorted = posts.slice();
      allSorted.sort(compareByDateDesc);
      return allSorted;
    }

    const featuredList = [];

    for (let i = 0; i < posts.length; i += 1) {
      const post = posts[i];

      if (post.featured === true) {
        featuredList.push(post);
      }
    }

    if (featuredList.length > 0) {
      featuredList.sort(compareFeatured);
      return featuredList;
    }

    // fall back to newest post when zero posts carry featured true
    const fallbackSorted = posts.slice();
    fallbackSorted.sort(compareByDateDesc);
    const newestOnly = [fallbackSorted[0]];
    return newestOnly;
  }

  // params: post (required)
  function buildPostCard(post) {
    const cardLink = document.createElement('a');
    cardLink.className = 'card blog-card';
    const resolvedHref = resolvePostHref(post.href);
    cardLink.setAttribute('href', resolvedHref);

    const meta = document.createElement('small');
    meta.className = 'blog-card-meta';
    meta.textContent = post.date + ' · ' + post.readTime;
    cardLink.appendChild(meta);

    const title = document.createElement('h3');
    title.textContent = post.title;
    cardLink.appendChild(title);

    const subtitle = document.createElement('p');
    subtitle.textContent = post.subtitle;
    cardLink.appendChild(subtitle);

    return cardLink;
  }

  // params: tabId (required), label (required), isSelected (required), onSelect (required)
  function buildTabButton(tabId, label, isSelected, onSelect) {
    const button = document.createElement('button');
    button.setAttribute('type', 'button');
    button.className = 'blog-tab';
    button.setAttribute('role', 'tab');
    button.setAttribute('data-tab', tabId);

    const selectedText = isSelected ? 'true' : 'false';
    button.setAttribute('aria-selected', selectedText);
    button.textContent = label;

    button.addEventListener('click', function () {
      onSelect(tabId);
    });

    return button;
  }

  // params: gridContainer (required), posts (required), activeTab (required)
  function renderPostGrid(gridContainer, posts, activeTab) {
    gridContainer.innerHTML = '';
    const visiblePosts = getVisiblePosts(posts, activeTab);

    for (let i = 0; i < visiblePosts.length; i += 1) {
      const post = visiblePosts[i];
      const card = buildPostCard(post);
      gridContainer.appendChild(card);
    }
  }

  // params: tabButtons (required), activeTab (required)
  function syncTabSelection(tabButtons, activeTab) {
    for (let i = 0; i < tabButtons.length; i += 1) {
      const button = tabButtons[i];
      const tabId = button.getAttribute('data-tab');
      const isSelected = tabId === activeTab;
      const selectedText = isSelected ? 'true' : 'false';
      button.setAttribute('aria-selected', selectedText);
    }
  }

  // params: container (required), schema (required)
  function mountFeedContainer(container, schema) {
    let activeTab = schema.DEFAULT_BLOG_TAB || TAB_FEATURED;
    const posts = schema.BLOG_POSTS || [];

    const tabList = document.createElement('div');
    tabList.className = 'blog-tabs';
    tabList.setAttribute('role', 'tablist');
    tabList.setAttribute('aria-label', 'blog posts');

    const grid = document.createElement('div');
    grid.className = 'blog-grid grid-s';
    grid.setAttribute('role', 'tabpanel');

    const tabButtons = [];

    // params: nextTab (required)
    function handleTabChange(nextTab) {
      activeTab = nextTab;
      syncTabSelection(tabButtons, activeTab);
      renderPostGrid(grid, posts, activeTab);
    }

    const featuredSelected = activeTab === TAB_FEATURED;
    const featuredButton = buildTabButton(TAB_FEATURED, 'featured', featuredSelected, handleTabChange);
    tabButtons.push(featuredButton);
    tabList.appendChild(featuredButton);

    const allSelected = activeTab === TAB_ALL;
    const allButton = buildTabButton(TAB_ALL, 'all', allSelected, handleTabChange);
    tabButtons.push(allButton);
    tabList.appendChild(allButton);

    container.appendChild(tabList);
    container.appendChild(grid);

    renderPostGrid(grid, posts, activeTab);
  }

  // params: none
  function initBlogController() {
    const schema = getBlogSchema();

    // exit cleanly when blogSchema is missing
    if (!schema) {
      return;
    }

    const containers = document.querySelectorAll(BLOG_FEED_SELECTOR);

    if (containers.length === 0) {
      return;
    }

    for (let i = 0; i < containers.length; i += 1) {
      const container = containers[i];
      mountFeedContainer(container, schema);
    }
  }

  document.addEventListener('DOMContentLoaded', initBlogController);
})();
