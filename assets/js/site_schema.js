// usage: load before graph_bridge.js to register site constants, socials, and page vertices on window.StrngrSite.schema
(function () {
  const SITE_BRAND = 'rendle.';
  const SITE_COPYRIGHT = '2026, Rendle';
  const ROOT_PAGE_ID = 'home';

  const SITE_SOCIALS = [
    {
      label: 'github.com/caud-me',
      href: 'https://github.com/caud-me',
      external: true
    },
    {
      label: 'facebook.com/whyeron',
      href: 'https://facebook.com/whyeron',
      external: true
    },
    {
      label: 'arronjerwin.caudilla@unc.edu.ph',
      href: 'mailto:arronjerwin.caudilla@unc.edu.ph',
      external: false
    }
  ];

  const SITE_PAGES = [
    {
      id: 'home',
      parentId: null,
      label: 'rendle.',
      path: 'index.html',
      inNav: false,
      inFooter: false
    },
    {
      id: 'instruct-4',
      parentId: 'home',
      label: 'instruct-4',
      path: 'blog/instruct-4/index.html',
      inNav: false,
      inFooter: false
    },
    {
      id: 'instruct-3-6-1',
      parentId: 'home',
      label: 'instruct-3.6.1',
      path: 'blog/instruct-3-6-1/index.html',
      inNav: false,
      inFooter: false
    },
    {
      id: 'rendle',
      parentId: 'home',
      label: 'rendle studio',
      path: 'blog/rendle/index.html',
      inNav: false,
      inFooter: false
    },
    {
      id: 'tride',
      parentId: 'home',
      label: 'tride',
      path: 'blog/tride/index.html',
      inNav: false,
      inFooter: false
    },
    {
      id: 'whyr-gsheets',
      parentId: 'home',
      label: 'whyr-gsheets',
      path: 'blog/whyr-gsheets/index.html',
      inNav: false,
      inFooter: false
    }
  ];

  // create global namespace object when missing
  if (!window.StrngrSite) {
    window.StrngrSite = {};
  }

  window.StrngrSite.schema = {
    SITE_BRAND: SITE_BRAND,
    SITE_COPYRIGHT: SITE_COPYRIGHT,
    ROOT_PAGE_ID: ROOT_PAGE_ID,
    SITE_SOCIALS: SITE_SOCIALS,
    SITE_PAGES: SITE_PAGES
  };
})();
