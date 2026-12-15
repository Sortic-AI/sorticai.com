const urls = [
  '/',
  '/platform/',
  '/agents/',
  '/agents/us-trademark-filing/',
  '/agents/trademark-intake/',
  '/agents/ai-use-case-health-check/',
  '/agents/reg-radar/',
  '/fields/',
  '/skill/',
  '/about/',
  '/contact/',
  '/privacy/',
];

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist-live',
      numberOfRuns: 1,
      url: urls,
      settings: {
        chromeFlags: '--no-sandbox --disable-gpu --headless=new',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'categories:pwa': 'off',
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: '.lighthouseci',
    },
  },
};
