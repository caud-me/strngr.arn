// usage: load after site_schema.js to register blog constants and post metadata on window.StrngrSite.blogSchema
(function () {
  const DEFAULT_BLOG_TAB = 'featured';

  const BLOG_POSTS = [
    {
      id: 'instruct-4',
      shortLabel: 'instruct-4',
      title: 'instruct-4: turning a bloated prompt into a modular agent router',
      subtitle: 'how instruct-4 separates routing, on-demand skills, and memory from heavy domain rules.',
      spotlightTitle: 'instruct-4',
      spotlightSubtitle: 'an ongoing study on turning a 641-byte prompt into a modular agent router with on-demand skills and clean memory.',
      kind: 'Working Paper',
      series: 'instruct',
      date: '2026-12-08',
      dateLabel: 'December 8, 2026',
      readTime: '15 min read',
      href: 'blog/instruct-4/index.html',
      featured: true,
      priority: 1
    },
    {
      id: 'instruct-3-6-1',
      shortLabel: 'instruct-3.6.1',
      title: 'instruct-3.6.1: hardening a monolithic prompt kernel from 3.5 to 3.6',
      subtitle: 'comparing instruct-3.6.1 against 3.6 and 3.5 across 7 files, memory locks, and shell guards.',
      spotlightTitle: 'instruct-3.6.1',
      spotlightSubtitle: 'an ongoing study comparing instruct-3.6.1 against 3.6 and 3.5 across 7 files, memory locks, and shell guards.',
      kind: 'Working Paper',
      series: 'instruct',
      date: '2026-12-08',
      dateLabel: 'December 8, 2026',
      readTime: '14 min read',
      href: 'blog/instruct-3-6-1/index.html',
      featured: true,
      priority: 2
    },
    {
      id: 'rendle',
      shortLabel: 'rendle studio',
      title: 'rendle: building a modular kinetic typography studio in plain js',
      subtitle: 'how i built a seeded plugin host, real-time dither engine, and keyframe dock without bundlers.',
      spotlightTitle: 'rendle.',
      spotlightSubtitle: 'how i built a seeded plugin host, real-time dither engine, and keyframe dock without bundlers.',
      kind: 'Article',
      series: 'apps',
      date: '2026-12-08',
      dateLabel: 'December 8, 2026',
      readTime: '5 min read',
      href: 'blog/rendle/index.html',
      featured: true,
      priority: 3
    },
    {
      id: 'tride',
      shortLabel: 'tride',
      title: 'tride: modeling a civic tricycle registry across relational databases and offline pwas',
      subtitle: 'ongoing research notes on naga city toda governance, 3nf constraints, ra 10173 privacy, and instruct-3.6.1.',
      spotlightTitle: 'tride',
      spotlightSubtitle: 'ongoing research notes on naga city toda governance, 3nf constraints, ra 10173 privacy, and instruct-3.6.1.',
      kind: 'Working Paper',
      series: 'apps',
      date: '2026-12-08',
      dateLabel: 'December 8, 2026',
      readTime: '16 min read',
      href: 'blog/tride/index.html',
      featured: true,
      priority: 4
    },
    {
      id: 'whyr-gsheets',
      shortLabel: 'whyr-gsheets',
      title: 'whyr-gsheets: a minimalist design system for google sheets',
      subtitle: 'fraunces earth tones, 9-color item cycles, column-role mapping, and sheet protection gates.',
      spotlightTitle: 'whyr-gsheets',
      spotlightSubtitle: 'fraunces earth tones, 9-color item cycles, column-role mapping, and sheet protection gates.',
      kind: 'Working Paper',
      series: 'instruct',
      date: '2026-12-08',
      dateLabel: 'December 8, 2026',
      readTime: '11 min read',
      href: 'blog/whyr-gsheets/index.html',
      featured: true,
      priority: 5
    }
  ];

  // create global namespace object when missing
  if (!window.StrngrSite) {
    window.StrngrSite = {};
  }

  window.StrngrSite.blogSchema = {
    DEFAULT_BLOG_TAB: DEFAULT_BLOG_TAB,
    BLOG_POSTS: BLOG_POSTS
  };
})();
