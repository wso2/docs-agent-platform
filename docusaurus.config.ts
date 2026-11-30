import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import fs from 'fs';
import gtmNoscriptPlugin from './plugins/gtm-noscript';
import logger from '@docusaurus/logger';
import path from 'path';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

// Pages written for the combined documentation site, which also has the
// self-hosted Agent Manager releases, AI & Agent Control Plane, and AI Gateway
// docs. Their relative links to those pages can't be resolved in this site, so
// here they become links to the same pages on the combined site (the URL at
// which the page's folder is served there), and they skip the broken links check.
// Every other page keeps the usual check.
const combinedSitePages: Record<string, string> = {
  'versioned_docs/version-cloud-v2/self-hosted/get-started.mdx':
    'https://choreolabs.com/documentation/agent-management/self-hosted/',
};
const versions: string[] = JSON.parse(fs.readFileSync('./versions.json', 'utf-8'));
// Versions cut ahead of their release. Their pages are built and reachable by URL,
// but stay out of the version dropdown, the announcement bar, search, and search
// engines until the release ships; remove one from this list to publish it.
const unreleasedVersions: string[] = [];
// STS (short-term support) releases are listed in the version dropdown but never
// become the default version; the site keeps opening on the latest other release.
const stsVersions = ['v2026.11.0'];
const stsLabel = (v: string) => `STS ${v.replace(/^v/, '')}`;
// Skip non-release entries like "cloud" which are manually maintained versions
const latestVersion =
  versions.find(v => /^v\d+/.test(v) && !stsVersions.includes(v) && !unreleasedVersions.includes(v))
  ?? versions[0];
// The newest published release, STS or not. The announcement bar announces this one.
const newestRelease =
  versions.find(v => /^v\d+/.test(v) && !unreleasedVersions.includes(v)) ?? versions[0];
const newestReleaseLabel = stsVersions.includes(newestRelease)
  ? stsLabel(newestRelease)
  : newestRelease;

// Read quickStartDockerTag from _constants.md
const constantsFile = fs.readFileSync('./docs/_constants.md', 'utf-8');
const dockerTagMatch = constantsFile.match(/quickStartDockerTag:\s*['"]([^'"]+)['"]/);
const quickStartDockerTag = dockerTagMatch ? dockerTagMatch[1] : latestVersion;

// Where the announcement bar's link points: the official wso2.com download page, not a
// GitHub release, which an STS release may not have.
const releaseUrl =
  'https://wso2.com/products/downloads/?product=wso2agentmanager&package=quickstart';

// Pages whose path changed when the docs were reorganised into the
// Get Started / Concepts / Guides / Tutorials / References structure. The
// pre-reorganisation URLs are mapped forward to keep existing bookmarks and
// inbound links working.
const reorganizedPaths: [string, string][] = [
  ['overview/what-is-amp', 'get-started/what-is-amp'],
  ['getting-started/quick-start', 'get-started/quick-start'],
  ['getting-started/on-k3d', 'guides/on-k3d'],
  ['getting-started/create-your-first-agent', 'tutorials/create-your-first-agent'],
  ['components/amp-instrumentation', 'guides/amp-instrumentation'],
  ['administration/isolation-tiers/gvisor', 'guides/isolation-tiers/gvisor'],
  ['administration/isolation-tiers/kata', 'guides/isolation-tiers/kata'],
];

const config: Config = {
  title: 'WSO2 Agent Manager',
  tagline: 'Run, govern, observe, evaluate, and secure AI agents at scale',
  favicon: 'img/WSO2-Logo.png',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    // Disabled: on Docusaurus 3.10.2, v4:true pulls in the Rust-based Faster
    // bundler, which has a build-breaking MDX compilation bug when several
    // near-identical versioned docs are processed together (confirmed via
    // bisection against getting-started/on-a-vm.mdx's 5 version copies,
    // reproducible only with v4 enabled). Revisit once that's fixed upstream.
    v4: false,
  },

  // Set the production url of your site here
  url: 'https://wso2.com',
  // Set the /<baseUrl>/ pathname under which the site is served.
  // through to this GitHub Pages site.
  baseUrl: '/agent-platform/docs/',

  // Set true for GitHub pages deployment.
  trailingSlash: true,

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'wso2', // Usually your GitHub org/user name.
  projectName: 'docs-agent-platform', // Usually your repo name.

  onBrokenLinks: 'throw',

  customFields: {
    latestVersion,
    searchProvider: 'auto',
  },

  // CookiePro must load before GTM so it can categorize/block tracking
  // scripts pending consent;
  headTags: [
    {
      tagName: 'script',
      attributes: {type: 'application/ld+json'},
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': 'https://wso2.com/#organization',
            name: 'WSO2 LLC',
            url: 'https://wso2.com',
            logo: 'https://wso2.com/agent-platform/docs/img/WSO2-Logo.png',
          },
          {
            '@type': 'WebSite',
            '@id': 'https://wso2.com/agent-platform/docs/#website',
            name: 'WSO2 Agent Manager Documentation',
            url: 'https://wso2.com/agent-platform/docs/',
            inLanguage: 'en',
            publisher: {'@id': 'https://wso2.com/#organization'},
          },
        ],
      }),
    },
    {
      tagName: 'script',
      attributes: {
        src: 'https://cookie-cdn.cookiepro.com/scripttemplates/otSDKStub.js',
        type: 'text/javascript',
        charset: 'UTF-8',
        'data-domain-script': '486163bc-a8c5-40d8-b185-c707cc718a23',
      },
    },
    {
      tagName: 'script',
      attributes: {
        type: 'text/javascript',
      },
      innerHTML: 'function OptanonWrapper() { }',
    },
    {
      tagName: 'script',
      attributes: {},
      innerHTML: `
        (function(w, d, s, l, i) {
          w[l] = w[l] || [];
          w[l].push({
            'gtm.start': new Date().getTime(),
            event: 'gtm.js'
          });
          var f = d.getElementsByTagName(s)[0],
            j = d.createElement(s),
            dl = l != 'dataLayer' ? '&l=' + l : '';
          j.setAttributeNode(d.createAttribute('data-ot-ignore'));
          j.async = true;
          j.src =
            'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
          f.parentNode.insertBefore(j, f);
        })(window, document, 'script', 'dataLayer', 'GTM-PSTXMT');
      `,
    },
  ],

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  // Enable mermaid for markdown files
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: ({sourceFilePath, url}) => {
        const page = sourceFilePath.split(path.sep).join('/');
        const base = Object.entries(combinedSitePages).find(([file]) => page === file || page.endsWith(`/${file}`))?.[1];
        if (base) {
          // ./ai-gateway/1.2.0/overview.md#tag -> <base>ai-gateway/1.2.0/overview#tag
          const target = new URL(url, base);
          target.pathname = target.pathname.replace(/(\/index|\/README)?\.mdx?$/i, (m, index) => (index ? '/' : ''));
          return target.href;
        }
        logger.warn`Markdown link with URL code=${url} in source file path=${path.relative(process.cwd(), sourceFilePath)} couldn't be resolved.`;
        return undefined;
      },
    },
  },

  // Enable mermaid theme
  themes: ['@docusaurus/theme-mermaid'],

  plugins: [
    [
      '@signalwire/docusaurus-plugin-llms-txt',
      {
        content: {
          // Redirect-only pages (src/pages) have no content to convert.
          excludeRoutes: [
            '/agent-platform/docs/',
            '/agent-platform/docs/docs/**',
            ...unreleasedVersions.map(v => `/agent-platform/docs/${v}/**`),
          ],
        },
      },
    ],
    [
      require.resolve('docusaurus-lunr-search'),
      {
        // Next and unreleased versions are noindexed; keep them out of search results too.
        excludeRoutes: ['next', 'next/**', ...unreleasedVersions.flatMap(v => [v, `${v}/**`])],
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        // Send the /latest/ form of each pre-reorganisation URL to the
        // canonical page in one hop; the alias follows whatever is current.
        redirects: [
          // cloud-v2 merged its MCP registration guide into the Agent Control Plane page.
          {
            from: '/cloud-v2/guides/register-mcp-proxy',
            to: '/cloud-v2/agent-control-plane/create/mcp-servers',
          },
          ...reorganizedPaths.map(([from, to]) => ({
            from: `/latest/${from}`,
            to: `/${latestVersion}/${to}`,
          })),
          ...['next', 'cloud', 'cloud-v2', latestVersion, ...stsVersions, 'latest'].map((alias) => ({
            from: `/${alias}`,
            // cloud-v2 has no What is AMP page; it opens on its Quick Start Guide.
            to: alias === 'cloud-v2' ? '/cloud-v2/quick-start' : `/${alias === 'latest' ? latestVersion : alias}/get-started/what-is-amp`,
          })),
        ],
        createRedirects(existingPath: string) {
          if (existingPath.includes(`/${latestVersion}/`)) {
            return [existingPath.replace(`/${latestVersion}/`, '/latest/')];
          }
          return undefined;
        },
      },
    ],
    gtmNoscriptPlugin,
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          // baseUrl already ends in /docs/ (see above), so mount the docs
          // plugin at that root instead of nesting another docs/ segment.
          routeBasePath: '/',
          lastVersion: latestVersion,
          versions: {
            current: {
              label: 'Next',
              banner: 'unreleased',
              noIndex: true,
            },
            cloud: {
              label: 'Cloud',
              banner: 'none',
              path: 'cloud',
            },
            'cloud-v2': {
              label: 'Cloud v2',
              banner: 'none',
              path: 'cloud-v2',
            },
            [latestVersion]: {
              label: latestVersion,
              path: latestVersion,
            },
            // An STS release sorts above the default version, which would
            // otherwise give it the "unreleased" banner. Until it ships, it keeps
            // that banner and stays out of search engines.
            ...Object.fromEntries(stsVersions.map((v) => [v, {
              label: stsLabel(v),
              path: v,
              banner: unreleasedVersions.includes(v) ? 'unreleased' as const : 'none' as const,
              noIndex: unreleasedVersions.includes(v),
            }])),
          },
          sidebarPath: './sidebars.ts',
          showLastUpdateAuthor: true,
          showLastUpdateTime: true,
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            'https://github.com/wso2/docs-agent-platform/edit/main/',
        },
        blog: false, // Disable blog until we have content
        sitemap: {
          changefreq: null,
          priority: null,
          ignorePatterns: ['/agent-platform/docs/search/**'],
        },
        theme: {
          // Order matters: amp-theme.css layers the site theme over
          // custom.css and relies on loading second to win on equal
          // specificity. Do not reorder.
          customCss: [
            './src/css/custom.css',
            './src/css/amp-theme.css',
          ],
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {

    // Replace with your project's social card
    // image: 'img/amp-social-card.png',
    metadata: [
      {property: 'og:site_name', content: 'WSO2 Agent Manager'},
      {property: 'og:type', content: 'website'},
    ],
    announcementBar: {
      // Announce newestRelease (versions.json), NOT quickStartDockerTag. The latter is the
      // container image tag the quick-start guide pins, and it moves for reasons that have
      // nothing to do with a release: 271d85aaa retagged it to a ThunderID version, which
      // silently changed this banner to announce a "1.0.0" release of Agent Manager that
      // did not exist.
      // A new id per release shows the bar again to readers who closed the last one.
      id: `release_${newestRelease.replace(/\./g, '_')}`,
      content:
        `🎉 WSO2 Agent Manager <a target="_blank" rel="noopener noreferrer" href="${releaseUrl}">${newestReleaseLabel}</a> has been released! Explore what's new. 🎉`,
      isCloseable: true,
    },

    algolia: {
      appId: 'HGUIB02S86',
      apiKey: '08ce042847a47babb4833e131c226e33',
      indexName: 'Docs-agent-platform Crawler',
      contextualSearch: false,
      searchParameters: {},
      askAi: {
        assistantId: 'X4ZuiOLg5WnL',
      }
    },
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      logo: {
        href: `/${latestVersion}/get-started/what-is-amp`,
        alt: 'WSO2 Agent Manager Logo',
        src: 'img/WSO2 Agent Manager Logo_Black.svg',
        srcDark: 'img/WSO2 Agent Manager Logo_white.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Documentation',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
          dropdownActiveClassDisabled: true,
          // Custom option, see src/theme/NavbarItem/DocsVersionDropdownNavbarItem.tsx.
          // Next, then every release in versions.json order; a divider sets Cloud apart.
          versionGroups: [
            {versions: ['current', ...versions.filter(v => !v.startsWith('cloud') && !unreleasedVersions.includes(v))]},
            {versions: ['cloud', 'cloud-v2']},
          ],
        },
        {
          href: 'https://github.com/wso2/agent-manager',
          position: 'right',
          className: 'header-github-link',
          'aria-label': 'GitHub repository',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            {
              label: 'Overview',
              to: `/${latestVersion}/get-started/what-is-amp`,
            },
            {
              label: 'Quick Start',
              to: `/${latestVersion}/get-started/quick-start`,
            },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'GitHub Discussions',
              href: 'https://github.com/wso2/agent-manager/discussions',
            },
            {
              label: 'Issues',
              href: 'https://github.com/wso2/agent-manager/issues',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: 'https://github.com/wso2/agent-manager',
            },
            {
              label: 'WSO2',
              href: 'https://wso2.com',
            },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} WSO2 LLC. Licensed under Apache License 2.0.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
