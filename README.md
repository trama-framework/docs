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
| `src/content/docs/tasks/` | The task pages |
| `src/content/docs/pt-br/` | The same pages in Brazilian Portuguese, at the same paths |
| `src/content/i18n/` | The texts of the interface in each language: the ones written here, and the ones of Starlight that are replaced |
| `src/assets/` | The pictures, shared by both languages |
| `src/components/Example.astro`, `src/lib/example.mjs` | The examples, read from the framework repository |
| `src/pages/reference/`, `src/components/Reference*.astro`, `src/lib/reference.mjs` | The reference, generated from the code of the framework |
| `compose.yaml` | The containers that generate the reference, serve the site and build it |
| `src/components/PageLink.astro`, `src/lib/address.mjs` | Links from one page to another |
| `src/components/LanguageSelect.astro` | The language cells of the header |
| `src/components/` (the rest) | The parts of Starlight that are replaced: the theme, the link of the header, the foot of a page |
| `src/styles/docs.css` | The look of Trama applied to Starlight |
| `src/lib/code-theme.mjs` | The colours of the code blocks |
| `astro.config.mjs` | The configuration of the site, the languages and the sections of the sidebar |

## The sections

The sidebar has six sections, in this order: Introduction, Coming from Filament, Principles, Tasks, Reference, Components.
They are listed in `astro.config.mjs`. A section is one page (`src/content/docs/introduction.mdx`) or a folder of pages (`src/content/docs/tasks/`).
A section appears in the sidebar only when it has a page. There are no empty pages kept as placeholders.

A task page exists only for what runs in the framework. It has the same parts every time: what you will have at the end, before you start, the steps, what just happened, when it goes wrong, next.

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

## The reference

The Reference section has one page for each public class of Trama: its properties and its methods, public and protected, with their signatures and the sentence that describes each one. Nobody writes these pages. The `reference` container runs `packages/trama/bin/reference.php` of the framework repository, on the PHP image of the framework, and writes `src/generated/reference.json`, which is not kept in Git. `src/pages/reference/` turns it into pages.

What is in it is decided in the code of the framework: a class marked `@internal` stays out, and a public method without a sentence in its docblock stops the generation, and with it the build.

The reference is in English only, because it is the code speaking. Under `/pt-br/` the same pages are shown with the interface in Portuguese and a note that says so.

## Links between pages

The site is published under a path, so a page never writes the address of another page directly. It uses `PageLink`, with the address from the root of the documentation:

```mdx
import PageLink from '../../../components/PageLink.astro';

<PageLink href="/tasks/installation/">Install Trama</PageLink>
```

Markdown links are for other sites and for the anchors of the same page.

A page in Portuguese writes the same `href`, without `/pt-br`. The link gets the folder of the language of the page it is on.

## The two languages

The documentation is written in English and in Brazilian Portuguese. English is at the root of the site (`/`, `/tasks/installation/`) and Portuguese under `/pt-br/` (`/pt-br/`, `/pt-br/tasks/installation/`). It is the i18n of Starlight, with a root locale and `pt-br`, so the sidebar, the search, the outline of a page and the previous and next links follow the language of the page.

**The addresses are not translated.** A page and its translation have the same path: `src/content/docs/tasks/theme.mdx` and `src/content/docs/pt-br/tasks/theme.mdx`. That is how Starlight knows one is the translation of the other, and how the language cells of the header lead to the same page in the other language.

**A page is written in both languages or in none.** `npm test` fails when a page exists in only one, and when a page does not show the same examples and the same pictures, in the same order, in both. The publishing workflow runs the tests before it builds.

What is translated and what is not:

| Part | In a Portuguese page |
|---|---|
| The text, the titles, the notes, the alternative text of a picture | Translated |
| The title of a fragment typed by hand | Translated: `composer.json (trecho)` |
| Examples | The same `<Example>`, with the same file. Code is never translated |
| Class names, method names, file paths, commands | As they are |
| A message quoted from the code | In English, as the reader will see it, with the explanation around it in Portuguese |
| "Business logic first framework." | In English |
| Pictures | The same files of `src/assets/` |
| The link to the website | `https://trama-framework.github.io/pt-br/` |

The names of the sections of the sidebar are translated in `astro.config.mjs`. The texts of the header, of the foot of a page and of the first page are in `src/content/i18n/en.json` and `src/content/i18n/pt-BR.json`, and the second file also replaces some of the Portuguese texts of Starlight.

The host answers every address that does not exist with one file, `404.html`, which is in English. When the address asked for is under `/pt-br/`, that page sends the reader to `/pt-br/404/`, the same page in Portuguese.

### How the Portuguese is written

It is Brazilian Portuguese, written as a Brazilian developer writes documentation: direct, addressed to "você", without "simplesmente" and without "basta". The grammar is the Brazilian one ("está rodando", never "está a rodar"), and so are the words: arquivo, tela, usuário, time, registro, seção, compartilhar, por padrão, atualizar, contato, fato.

A term that Brazilian developers use in English stays in English. These are the terms fixed so far. A new page uses the same ones, and a new term is added here when it is first translated.

| English | Portuguese |
|---|---|
| panel | painel |
| theme | tema |
| page | página |
| task | tarefa |
| screen | tela |
| file | arquivo |
| demo application | aplicação de demonstração |
| look | aparência |
| default | padrão |
| address | endereço |
| route, router | rota, roteador |
| request | requisição |
| browser | navegador |
| step | passo |
| colour, shade, scale | cor, tom, escala |
| typeface, font file | fonte, arquivo de fonte |
| weight | peso |
| logo | logo (o logo) |
| corner, shadow | canto, sombra |
| dark mode | modo escuro |
| top bar | barra superior |
| field | campo |
| stylesheet | folha de estilos |
| override (a method) | sobrescrever |
| return (a value) | devolver |
| fragment (of a file typed by hand) | trecho |
| search | busca |
| website | site |
| source | código-fonte |
| session | sessão |
| sign in, sign out | entrar, sair |
| authenticator | autenticador |
| password | senha |
| header (of a request) | cabeçalho |
| attempt | tentativa |
| environment variable | variável de ambiente |
| return (of a person who signed in somewhere else) | volta |
| the demo | a demonstração |
| demo API | API de demonstração |
| scope | escopo |
| gallery | galeria |
| welcome page | página de boas-vindas |
| entry (of a menu) | entrada |
| customer, order, group | cliente, pedido, grupo |
| starting data | dados iniciais |
| start, stop (the demo) | subir, parar |
| block | bloco |
| table, column, row | tabela, coluna, linha |
| list page | página de lista |
| icon | ícone |
| group (of a menu), label (of a group) | grupo, rótulo |
| guard (a page) | proteger |
| require (a session) | exigir |
| refuse | recusar |
| update (of a block) | atualização |
| marker (of a route) | marcador |
| debug panel | painel de debug |
| bar (of the debug panel), foot (of a page) | barra, pé |
| record (of a request) | registro |
| redirect | redirecionamento |
| try (of a call) | tentativa |
| sort (a list), sort (of a list), sortable | ordenar, ordenação, ordenável |
| direction (of a sort), ascending, descending | direção, ascendente, descendente |
| pagination, paginate | paginação, paginar |
| numbered pages | páginas numeradas |
| empty state | estado vazio |
| header (of a column) | cabeçalho |
| prefix | prefixo |
| reload | recarregar |
| back button | botão de voltar |
| history (of the browser) | histórico |
| story (of the gallery) | história |
| fold, unfold (an entry or a part of the debug panel) | recolher, abrir |
| hidden (a name of the query) | escondido |
| stripes (of the bars of the debug panel), striped | listras, listrada |
| tooltip (of a button) | dica do botão |
| sidebar, foot of the sidebar | barra lateral, pé da barra lateral |
| point (of the shell, where a plugin draws) | ponto |
| filter, apply, clear | filtro, aplicar, limpar |
| blank (a filter with no value) | branco, em branco |
| comes selected (an option of a filter) | vem selecionada |
| access log | log de acesso |
| contract (of an API) | contrato |
| callback address | endereço de callback |
| set up (a panel) | configurar |
| block, display, value (of a display) | bloco, display, valor |
| columns, section, flush (a section) | colunas, seção, de ponta a ponta |
| skeleton (of a block) | esqueleto |
| load when seen, busy (a block) | carregar quando é visto, ocupado |
| hint, prefix, suffix | dica, prefixo, sufixo |
| choice (of config()) | escolha |
| size of a page, largest page | tamanho de uma página, maior página |
| label inside (a field) | rótulo dentro do campo |
| drag, double click | arrastar, clique duplo |
| header (of a request, of a call) | cabeçalho |
| limit of rate | limite de requisições |

Kept in English: plugin, trace id, span id, timeout, stack trace, resource, source (the class that reads records), label (of a `Ref`), enum, framework, build, middleware, front-end, service provider, panel provider, namespace, migration, model, debug, link, card, cache, favicon, API, login, token, cookie, driver, guard, view, hook, container, single sign-on, cursor, snake case, query, dashboard, badge, avatar, widget, drawer (the sidebar on a narrow screen), select (the control), state (the text that goes out with a login made somewhere else and comes back).

The titles of the parts of a task page:

| English | Portuguese |
|---|---|
| Before you start | Antes de começar |
| The steps | Os passos |
| What just happened | O que acabou de acontecer |
| Coming from Filament | Vindo do Filament |
| When it goes wrong | Quando dá errado |
| Next | Próximos passos |

## The brand

The look is the one of the website. The files below are copies of files of the framework repository, where the brand lives, and are copied again when the brand changes. The rules of the brand are in `brand/README.md` of that repository.

| Here | Comes from, in the framework repository |
|---|---|
| `brand/tokens.css` | `brand/tokens.css` |
| `brand/logo/lockup.svg`, `brand/logo/lockup-on-light.svg` | `brand/logo/` |
| `public/favicon.svg` | `brand/logo/favicon.svg` |

Dark is the theme of the documentation, and there is no button to change it. The light theme is still there. Add `?theme=light` to an address, as in http://127.0.0.1:4322/tasks/theme/?theme=light: it shows the light theme and keeps it for the next pages.

`?theme=dark` is the way back, and it is kept too. The choice lives in the browser under the key `starlight-theme`, the same one the website uses, so it carries over between the two.

JetBrains Mono and Inter are served by the site itself, from the `@fontsource-variable` packages. No font, script or tracker is loaded from another server.

## Publishing

`.github/workflows/publish.yml` builds the site and publishes it with GitHub Pages on every push to `main`.

The workflow checks out `trama-framework/framework` into the folder `framework` and sets `FRAMEWORK_PATH` to it, because the examples are read from there. **That checkout needs the framework repository to be readable by the workflow**: it works as it is while the framework repository is public, and needs a token with read access to it otherwise.

The examples are read from the default branch of the framework repository at the moment of the build. A change there that removes a file used by a page shows up as a failed build of the documentation the next time it is built.

## Licence

The documentation is under the [MIT licence](LICENSE.md).
