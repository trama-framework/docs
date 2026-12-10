import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

import { codeTheme } from './src/lib/code-theme.mjs';
import { grouped, pageOf, readReference } from './src/lib/reference.mjs';

// Where the site is published. Locally it has no address and lives at "/".
// The publishing workflow sets both, for example https://example.org and /docs.
const site = process.env.SITE_URL || undefined;
const base = process.env.SITE_BASE || '/';

// The sections of the documentation, in reading order. A section is either one page
// (src/content/docs/<slug>.md or .mdx) or a folder of pages (src/content/docs/<slug>/).
// The introduction is the first page of the documentation, its root.
// A section with no page is left out of the sidebar, so nothing empty is ever shown.
// The documentation is in English only.
const sections = [
  { label: 'Introduction', slug: 'index' },
  { label: 'Coming from Filament', slug: 'coming-from-filament' },
  { label: 'Principles', slug: 'principles' },
  { label: 'Tasks', slug: 'tasks' },
  { label: 'Reference', slug: 'reference' },
  { label: 'Components', slug: 'components' },
];

const docs = fileURLToPath(new URL('./src/content/docs/', import.meta.url));
const isPage = (name) => /\.mdx?$/.test(name);

const sidebar = sections.flatMap(({ label, slug }) => {
  if (existsSync(`${docs}${slug}.md`) || existsSync(`${docs}${slug}.mdx`)) {
    return [{ label, slug }];
  }
  if (slug === 'reference') {
    // Generated from the code of the framework, in English only: one page for each public class.
    return [
      {
        label,
        collapsed: true,
        items: [
          { label: 'Every class', link: '/reference/' },
          ...grouped(readReference()).map(({ group, classes }) => ({
            label: group,
            collapsed: true,
            items: classes.map((one) => ({ label: one.shortName, link: pageOf(one.name) })),
          })),
        ],
      },
    ];
  }
  const folder = `${docs}${slug}`;
  if (existsSync(folder) && readdirSync(folder, { recursive: true }).some((name) => isPage(String(name)))) {
    return [{ label, items: [{ autogenerate: { directory: slug } }] }];
  }
  return [];
});

export default defineConfig({
  site,
  base,
  // The address is given as numbers so the server answers on IPv4.
  // Port 4322 is the one of the documentation. The website uses 4321.
  server: { port: 4322, host: '127.0.0.1' },
  devToolbar: { enabled: false },
  integrations: [
    starlight({
      title: 'Trama',
      description: 'The documentation of Trama, a business logic first framework for building admin panels in PHP.',
      logo: {
        dark: './brand/logo/lockup.svg',
        light: './brand/logo/lockup-on-light.svg',
        alt: 'Trama documentation',
        replacesTitle: true,
      },
      favicon: '/favicon.svg',
      customCss: ['./brand/tokens.css', './src/styles/docs.css'],
      defaultLocale: 'root',
      locales: { root: { label: 'English', lang: 'en' } },
      sidebar,
      credits: false,
      head: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } }],
      components: {
        ThemeProvider: './src/components/ThemeProvider.astro',
        // There is no button to change the theme: this one draws nothing.
        ThemeSelect: './src/components/ThemeSelect.astro',
        // The link back to the website, in the place Starlight keeps for social links.
        SocialIcons: './src/components/HeaderLinks.astro',
        Footer: './src/components/Footer.astro',
      },
      expressiveCode: {
        // One dark theme: code blocks are dark in the dark and in the light theme.
        themes: [codeTheme],
        useStarlightUiThemeColors: false,
        styleOverrides: {
          borderRadius: '0',
          borderColor: 'var(--trama-line-dark)',
          borderWidth: '1px',
          codeBackground: 'var(--trama-code-bg)',
          codeForeground: 'var(--trama-code-text)',
          codeFontFamily: 'var(--trama-font-code)',
          codeFontSize: '0.875rem',
          codeLineHeight: '1.65',
          codePaddingBlock: '1rem',
          codePaddingInline: '1.25rem',
          uiFontFamily: 'var(--trama-font-display)',
          uiFontSize: '0.75rem',
          focusBorder: 'var(--trama-lime)',
          scrollbarThumbColor: 'var(--trama-line-dark)',
          scrollbarThumbHoverColor: 'var(--trama-grey-dark)',
          frames: {
            shadowColor: 'transparent',
            frameBoxShadowCssValue: 'none',
            editorBackground: 'var(--trama-code-bg)',
            editorTabBarBackground: 'var(--trama-code-bg)',
            editorTabBarBorderColor: 'var(--trama-line-dark)',
            editorTabBarBorderBottomColor: 'var(--trama-line-dark)',
            editorActiveTabBackground: 'var(--trama-code-bg)',
            editorActiveTabForeground: 'var(--trama-bone)',
            editorActiveTabBorderColor: 'var(--trama-line-dark)',
            editorActiveTabIndicatorTopColor: 'var(--trama-lime)',
            editorActiveTabIndicatorBottomColor: 'var(--trama-line-dark)',
            editorActiveTabIndicatorHeight: '3px',
            terminalBackground: 'var(--trama-code-bg)',
            terminalTitlebarBackground: 'var(--trama-code-bg)',
            terminalTitlebarForeground: 'var(--trama-grey)',
            terminalTitlebarBorderBottomColor: 'var(--trama-line-dark)',
            terminalTitlebarDotsForeground: 'var(--trama-grey-dark)',
            terminalTitlebarDotsOpacity: '1',
            inlineButtonBackground: 'var(--trama-bone)',
            inlineButtonForeground: 'var(--trama-bone)',
            inlineButtonBorder: 'var(--trama-bone)',
            tooltipSuccessBackground: 'var(--trama-lime)',
            tooltipSuccessForeground: 'var(--trama-black)',
          },
        },
      },
    }),
  ],
  vite: {
    // strictPort: fail when 4322 is taken, instead of silently moving to another port.
    server: { strictPort: true },
  },
});
