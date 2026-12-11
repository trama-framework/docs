# Trama documentation

The documentation of [Trama](https://trama-framework.github.io), for whoever builds a panel with it.
It is a site of its own, published at https://trama-framework.github.io/docs/. The website links to it and does not contain it.

It is built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build), in the same versions the website uses.

## Running it

It needs Docker, and a copy of the [framework repository](https://github.com/trama-framework/framework) next to this one, because the examples and the reference are read from it (see "Examples" and "The reference" below).

```
docker compose up docs
```

The site answers at http://127.0.0.1:4322. Port 4322 is the one of the documentation, and the server stops with an error when the port is taken instead of moving to another.

| Command | What it does |
|---|---|
| `docker compose up docs` | Generates the reference, then serves the site locally, with changes applied as you save |
| `docker compose run --rm build` | Generates the reference, runs the tests and builds the site into `dist/` |

There is nothing to run before either of them. The reference is generated from the code of the framework every time, by a container of its own, so it cannot be forgotten and cannot be out of date.

Three variables of the environment change a build:

| Variable | Meaning | Default |
|---|---|---|
| `SITE_URL` | The address the site is published at, such as `https://trama-framework.github.io` | None |
| `SITE_BASE` | The path under that address, such as `/docs` | `/` |
| `FRAMEWORK_PATH` | Where the framework repository is | `../framework` |

To build the site as it is published:

```
SITE_URL=https://trama-framework.github.io SITE_BASE=/docs docker compose run --rm build
```

## Where things are

| Path | Holds |
|---|---|
| `src/content/docs/` | The pages in English. `index.mdx` is the first page of the site |
| `src/content/docs/guides/` | The guides |
| `src/content/i18n/en.json` | The texts of the interface written here |
| `src/assets/` | The pictures |
| `src/components/Example.astro`, `src/lib/example.mjs` | The examples, read from the framework repository |
| `src/pages/reference/`, `src/components/Reference*.astro`, `src/lib/reference.mjs` | The reference, generated from the code of the framework |
| `compose.yaml` | The containers that generate the reference, serve the site and build it |
| `src/content/docs/components/` | The pages of the components, one folder for each piece: `page`, `table`, `display`, `form` |
| `src/components/GalleryExample.astro`, `src/lib/story.mjs` | Code of the gallery, read from the framework repository |
| `src/components/ThemedPicture.astro`, `public/components/` | The pictures of the gallery, in the light and the dark theme |
| `src/lib/components.mjs` | The order of the Components section of the sidebar |
| `src/components/PageLink.astro`, `src/lib/address.mjs` | Links from one page to another |
| `src/components/` (the rest) | The parts of Starlight that are replaced: the theme, the link of the header, the foot of a page |
| `src/styles/docs.css` | The look of Trama applied to Starlight |
| `src/lib/code-theme.mjs` | The colours of the code blocks |
| `astro.config.mjs` | The configuration of the site and of the sidebar |
| `src/lib/sidebar.mjs` | The three areas, in their order, and the categories of the guides |
| `src/components/HeaderLinks.astro`, `src/components/Sidebar.astro` | The names of the areas, in the header and, on a phone, at the top of the menu |
| `src/components/AreaLinks.astro` | The three areas at the top of the home page, each with a line of what is in it |
| `src/lib/redirects.mjs` | The addresses the documentation had before, and where each one is now |

## The sections

The documentation is three areas, each with a sidebar of its own: Components, Guides and Reference, in this order. Their names are links in the header, the area the page is in underlined; on a phone, where the header has no room, they stand at the top of the menu, above the sidebar. The introduction, `src/content/docs/index.mdx`, is the home page: it belongs to no area and has no sidebar.
The areas are listed in `src/lib/sidebar.mjs`, each with the first page its name leads to. The plugin [`starlight-sidebar-topics`](https://github.com/HiDeoo/starlight-sidebar-topics) shows the sidebar of the area a page is in; `astro.config.mjs` gives it the three sidebars. A page that is in no area stops the build.

The guides are in four categories, in this order: Getting started, Data, Screens, Panel. `guideCategories` in `src/lib/sidebar.mjs` names the guides of each, and inside a category they are in the alphabetical order of their titles. A guide that is in no category stops the build. `test/sidebar.test.mjs` fails when the areas, the categories or the pages inside them are out of their order, or when the name of an area does not lead to the first page of its sidebar.

What a component is and does is on its page in Components, and only there: a guide that needs it links to it.

A guide exists only for what runs in the framework. It has the same parts every time: what you will have at the end, before you start, the steps, what just happened, when it goes wrong, next.

## Examples

Every example is a file of the demo application of the framework, shown by reference. A page never carries a copy of the code:

```mdx
import Example from '../../../components/Example.astro';

<Example file="demo/app/Panels/AdminPanel.php" />
```

`file` is a path from the root of the framework repository. The file is read when the site is built, so a page always shows the file as it is, and the name of the file is shown above the code.

**A reference to a file that does not exist stops the build**, with a message that names the file, the page that asked for it and the folder the framework repository was read from. That is the point of the mechanism: an example that stopped being true cannot be published.

A page can also show a named part of a file:

```mdx
<Example file="demo/routes/web.php" part="panel" />
```

The part is marked in the file itself, with two comments:

```php
// docs:start panel
Route::group([], AdminPanel::routes());
// docs:end panel
```

The marker lines are never shown, in a part or in a whole file. A part that does not exist, or that is never closed, also stops the build. Prefer the whole file: a reader, or a tool, must be able to copy a file and have it work.

A fragment that is typed by hand, because no file of the demo application holds it, says so in its title, as in `composer.json (fragment)`.

## Components

The Components section has one page for each component, in four groups, one for each piece: Page, Table, Display and Form, in the order of the gallery. Inside a group the pages are in the alphabetical order of their titles, as the gallery lists its stories, so a reader finds a component under the same piece in both. `src/lib/components.mjs` builds that order from the titles, and `test/components.test.mjs` fails when a group is not alphabetical. A new page is a file in the folder of its piece: the sidebar finds it.

A page starts with the code of the component, then what it looks like, then its methods, then its classes in the Reference.

**The code of the gallery.** Most components are not in the demo application yet, but every one has a story in the gallery, whose code is run when the gallery is drawn and whose pictures are compared in the browser tests of the framework. A page shows the code of cases of a story by name:

```mdx
import GalleryExample from '../../../../components/GalleryExample.astro';

<GalleryExample story="CheckboxRadio" cases={['A checkbox, required, with an error']} />
```

`story` is the class of the story without `Story`, and each case is named as the gallery names it. The code is shown as the gallery shows it under the case, `$this->field` written `$field`. A story or a case that does not exist stops the build. Where the demo application has the component, prefer `Example` and its whole file.

**The pictures of the gallery** are in `public/components/`, as `<name>-light.png` and `<name>-dark.png`, copied from `packages/trama/tests/Browser/pictures/` of the framework repository without the header and the sidebar of the gallery. `ThemedPicture` shows the one of the theme the page is read in:

```mdx
<ThemedPicture name="checkbox-radio" alt="What the picture shows" />
```

They are copied again when the gallery changes how a component looks.

## The reference

The Reference section has one page for each public class of Trama: its properties and its methods, public and protected, with their signatures and the sentence that describes each one. Nobody writes these pages. The `reference` container runs `packages/trama/bin/reference.php` of the framework repository, on the PHP image of the framework, and writes `src/generated/reference.json`, which is not kept in Git. `src/pages/reference/` turns it into pages.

What is in it is decided in the code of the framework: a class marked `@internal` stays out, and a public method without a sentence in its docblock stops the generation, and with it the build.


## Links between pages

The site is published under a path, so a page never writes the address of another page directly. It uses `PageLink`, with the address from the root of the documentation:

```mdx
import PageLink from '../../../components/PageLink.astro';

<PageLink href="/guides/installation/">Install Trama</PageLink>
```

Markdown links are for other sites and for the anchors of the same page.

## One language

The documentation is written in English only. No page is translated. The website links to it from its pages in every language.

The texts of the header, of the foot of a page and of the first page are in `src/content/i18n/en.json`.

## The brand

The look is the one of the website. The files below are copies of files of the framework repository, where the brand lives, and are copied again when the brand changes. The rules of the brand are in `brand/README.md` of that repository.

| Here | Comes from, in the framework repository |
|---|---|
| `brand/tokens.css` | `brand/tokens.css` |
| `brand/logo/lockup.svg`, `brand/logo/lockup-on-light.svg` | `brand/logo/` |
| `public/favicon.svg` | `brand/logo/favicon.svg` |

Dark is the theme of the documentation, and there is no button to change it. The light theme is still there. Add `?theme=light` to an address, as in http://127.0.0.1:4322/guides/theme/?theme=light: it shows the light theme and keeps it for the next pages.

`?theme=dark` is the way back, and it is kept too. The choice lives in the browser under the key `starlight-theme`, the same one the website uses, so it carries over between the two.

JetBrains Mono and Inter are served by the site itself, from the `@fontsource-variable` packages. No font, script or tracker is loaded from another server.

## Publishing

`.github/workflows/publish.yml` builds the site and publishes it with GitHub Pages on every push to `main`.

The workflow checks out `trama-framework/framework` into the folder `framework` and sets `FRAMEWORK_PATH` to it, because the examples are read from there. **That checkout needs the framework repository to be readable by the workflow**: it works as it is while the framework repository is public, and needs a token with read access to it otherwise.

The examples are read from the default branch of the framework repository at the moment of the build. A change there that removes a file used by a page shows up as a failed build of the documentation the next time it is built.

## Licence

The documentation is under the [MIT licence](LICENSE.md).
