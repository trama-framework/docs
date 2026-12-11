import { fileURLToPath } from 'node:url';

import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightSidebarTopics from 'starlight-sidebar-topics';

import { codeTheme } from './src/lib/code-theme.mjs';
import { componentGroups } from './src/lib/components.mjs';
import { areas, guideGroups } from './src/lib/sidebar.mjs';
import { redirectsUnder } from './src/lib/redirects.mjs';
import { grouped, pageOf, readReference } from './src/lib/reference.mjs';

// Where the site is published. Locally it has no address and lives at "/".
// The publishing workflow sets both, for example https://example.org and /docs.
const site = process.env.SITE_URL || undefined;
const base = process.env.SITE_BASE || '/';

// The documentation is three areas, Components, Guides and Reference, each with a sidebar of its own,
// chosen from the header (src/lib/sidebar.mjs). The introduction is the home page, with no sidebar.
// The documentation is in English only.

const docs = fileURLToPath(new URL('./src/content/docs/', import.meta.url));

// A group of the sidebar for each piece or category, its pages in the order the lib gives them.
const groupsOf = (groups) => groups.map((group) => ({ label: group.label, items: group.items.map(({ slug }) => slug) }));

const sidebars = {
  // One group for each piece, Page, Table, Display and Form, as the gallery has them, and inside a piece the
  // pages in the alphabetical order of their titles (src/lib/components.mjs).
  components: groupsOf(componentGroups(docs)),
  // The guides in their categories, and inside a category in the alphabetical order of their titles.
  guides: groupsOf(guideGroups(docs)),
  // Generated from the code of the framework: one page for each public class.
  reference: [
    { label: 'Every class', link: '/reference/' },
    ...grouped(readReference()).map(({ group, classes }) => ({
      label: group,
      collapsed: true,
      items: classes.map((one) => ({ label: one.shortName, link: pageOf(one.name) })),
    })),
  ],
};

// The plugin writes the base path before the link of an area itself.
const topics = areas.map(({ id, label, link }) => ({ id, label, link, items: sidebars[id] }));

export default defineConfig({
  site,
  base,
  // The addresses the documentation had before, so a link kept somewhere still arrives (src/lib/redirects.mjs).
  redirects: redirectsUnder(base),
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
      // Each area has its own sidebar: the plugin shows the one of the area the page is in.
      // The home page has none.
      plugins: [starlightSidebarTopics(topics, { exclude: ['/', '/404'] })],
      credits: false,
      head: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } }],
      components: {
        ThemeProvider: './src/components/ThemeProvider.astro',
        // There is no button to change the theme: this one draws nothing.
        ThemeSelect: './src/components/ThemeSelect.astro',
        // The link back to the website, in the place Starlight keeps for social links.
        SocialIcons: './src/components/HeaderLinks.astro',
        Footer: './src/components/Footer.astro',
        // The sidebar of the area, with the names of the areas above it on a phone, where the header has no room.
        Sidebar: './src/components/Sidebar.astro',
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
