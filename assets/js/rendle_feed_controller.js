// usage: load after blog_schema.js to render spotlight, latest releases, and related content algorithmically
(function () {
  const SPOTLIGHT_SELECTOR = '[data-spotlight-post]';
  const LATEST_SELECTOR = '[data-latest-releases]';
  const RELATED_SELECTOR = '[data-related-posts]';
  const MAX_LATEST_RELEASES = 4;
  const MAX_RELATED_POSTS = 3;

  // params: none
  function getRuntime() {
    if (!window.StrngrSite) {
      return null;
    }

    if (!window.StrngrSite.blogSchema) {
      return null;
    }

    if (!window.StrngrSite.bridge) {
      return null;
    }

    return window.StrngrSite;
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

  // params: postA (required), postB (required)
  function compareLatest(postA, postB) {
    const dateOrder = compareByDateDesc(postA, postB);

    if (dateOrder !== 0) {
      return dateOrder;
    }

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

  // params: posts (required)
  function pickSpotlightPost(posts) {
    if (!posts || posts.length === 0) {
      return null;
    }

    const featured = [];

    for (let i = 0; i < posts.length; i += 1) {
      const post = posts[i];

      if (post.featured === true) {
        featured.push(post);
      }
    }

    if (featured.length > 0) {
      featured.sort(compareFeatured);
      return featured[0];
    }

    const sorted = posts.slice();
    sorted.sort(compareLatest);
    return sorted[0];
  }

  // params: posts (required), limit (required)
  function pickLatestPosts(posts, limit) {
    if (!posts || posts.length === 0) {
      return [];
    }

    const sorted = posts.slice();
    sorted.sort(compareLatest);

    if (sorted.length <= limit) {
      return sorted;
    }

    const capped = sorted.slice(0, limit);
    return capped;
  }

  // params: posts (required), currentId (required), limit (required)
  function pickRelatedPosts(posts, currentId, limit) {
    if (!posts || posts.length === 0) {
      return [];
    }

    let currentPost = null;

    for (let i = 0; i < posts.length; i += 1) {
      const candidate = posts[i];

      if (candidate.id === currentId) {
        currentPost = candidate;
      }
    }

    const others = [];

    for (let j = 0; j < posts.length; j += 1) {
      const item = posts[j];

      if (item.id !== currentId) {
        others.push(item);
      }
    }

    // rank same series posts first, then priority ascending and date descending
    others.sort(function (postA, postB) {
      if (currentPost && currentPost.series) {
        const matchA = postA.series === currentPost.series;
        const matchB = postB.series === currentPost.series;

        if (matchA && !matchB) {
          return -1;
        }

        if (!matchA && matchB) {
          return 1;
        }
      }

      const order = compareFeatured(postA, postB);
      return order;
    });

    if (others.length <= limit) {
      return others;
    }

    const capped = others.slice(0, limit);
    return capped;
  }

  // params: label (required), href (required), className (required)
  function buildActionButton(label, href, className) {
    const anchor = document.createElement('a');
    anchor.className = className;
    anchor.setAttribute('href', href);

    const textSpan = document.createElement('span');
    textSpan.textContent = label;
    anchor.appendChild(textSpan);

    const arrowSpan = document.createElement('span');
    arrowSpan.textContent = '\u203A';
    anchor.appendChild(arrowSpan);

    return anchor;
  }

  // params: post (required), bridge (required), buttonText (required), showDate (required)
  function buildReleaseCard(post, bridge, buttonText, showDate) {
    const card = document.createElement('article');
    card.className = 'release-card';

    const top = document.createElement('div');
    top.className = 'release-card-top';

    if (post.kind) {
      const kindEl = document.createElement('p');
      kindEl.className = 'meta-mono';
      kindEl.textContent = post.kind;
      top.appendChild(kindEl);
    }

    const titleEl = document.createElement('h3');
    titleEl.className = 'release-card-title';
    titleEl.textContent = post.title;
    top.appendChild(titleEl);

    const descEl = document.createElement('p');
    descEl.className = 'release-card-desc';
    descEl.textContent = post.subtitle;
    top.appendChild(descEl);

    card.appendChild(top);

    const bottom = document.createElement('div');
    bottom.className = 'release-card-bottom';

    if (showDate && post.dateLabel) {
      const dateEl = document.createElement('p');
      dateEl.className = 'meta-mono';
      dateEl.textContent = post.dateLabel;
      bottom.appendChild(dateEl);
    }

    const resolvedHref = bridge.resolvePath(post.href);
    const button = buildActionButton(buttonText, resolvedHref, 'btn-dark');
    bottom.appendChild(button);

    card.appendChild(bottom);
    return card;
  }

  // params: container (required), posts (required), bridge (required)
  function renderSpotlight(container, posts, bridge) {
    const spotlight = pickSpotlightPost(posts);

    if (!spotlight) {
      return;
    }

    container.innerHTML = '';

    const heading = document.createElement('h2');
    heading.className = 'spotlight-title';
    heading.textContent = spotlight.spotlightTitle || spotlight.title;
    container.appendChild(heading);

    const subtitle = document.createElement('p');
    subtitle.className = 'spotlight-subtitle';
    subtitle.textContent = spotlight.spotlightSubtitle || spotlight.subtitle;
    container.appendChild(subtitle);

    const resolvedHref = bridge.resolvePath(spotlight.href);
    const button = buildActionButton('Read more', resolvedHref, 'btn-dark');
    container.appendChild(button);
  }

  // params: container (required), posts (required), bridge (required)
  function renderLatestReleases(container, posts, bridge) {
    const latest = pickLatestPosts(posts, MAX_LATEST_RELEASES);

    if (latest.length === 0) {
      return;
    }

    container.innerHTML = '';

    for (let i = 0; i < latest.length; i += 1) {
      const post = latest[i];
      const card = buildReleaseCard(post, bridge, 'Read article', true);
      container.appendChild(card);
    }
  }

  // params: container (required), posts (required), bridge (required)
  function renderRelatedPosts(container, posts, bridge) {
    const currentId = bridge.getCurrentPageId();
    const related = pickRelatedPosts(posts, currentId, MAX_RELATED_POSTS);

    if (related.length === 0) {
      return;
    }

    container.innerHTML = '';

    for (let i = 0; i < related.length; i += 1) {
      const post = related[i];
      const card = buildReleaseCard(post, bridge, 'Read more', false);
      container.appendChild(card);
    }
  }

  // params: none
  function initFeed() {
    const runtime = getRuntime();

    if (!runtime) {
      return;
    }

    const posts = runtime.blogSchema.BLOG_POSTS || [];
    const bridge = runtime.bridge;

    const spotlightContainer = document.querySelector(SPOTLIGHT_SELECTOR);

    if (spotlightContainer) {
      renderSpotlight(spotlightContainer, posts, bridge);
    }

    const latestContainer = document.querySelector(LATEST_SELECTOR);

    if (latestContainer) {
      renderLatestReleases(latestContainer, posts, bridge);
    }

    const relatedContainer = document.querySelector(RELATED_SELECTOR);

    if (relatedContainer) {
      renderRelatedPosts(relatedContainer, posts, bridge);
    }
  }

  document.addEventListener('DOMContentLoaded', initFeed);
})();
