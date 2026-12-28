# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Architecture

This is a monorepo for Shinyaigeek's tech blog (https://shinyaigeek.dev) using pnpm workspaces.

- **packages/applications/blog/** — the blog itself: React SSG built with Rspack
- **packages/applications/labs/** — experimental projects showcase: a React SSG built with webpack, served at labs.shinyaigeek.dev
- **packages/applications/worker/** — Cloudflare Worker that redirects English-preferring visitors on the bare and www hosts to the English host, and answers `Accept: text/markdown` on a directory URL with its `index.md`
- **packages/modules/build-tool/** — shared Rspack and webpack base configs, exported as TypeScript source, plus the dev server both apps are served from
- **packages/modules/ssg-router/** — the routing utilities the blog's and labs' static generation are both built on

The blog serves Japanese and English content, written as MDX, and renders every page to static HTML at build time.

### Content is MDX

Articles, fleets and profile entries are `.mdx` files, and all of them render
through `src/build/content/render-mdx.tsx`: `@mdx-js/mdx` compiles the source,
and the result is rendered to an HTML string the page embeds. Remark and rehype
plugins still apply — references, highlighting, heading ids — since MDX is
built on both.

What content can render besides Markdown is the registry in
`src/ui/content/components.tsx`. A lowercase key replaces the element Markdown
produces (`table` gets its scroll container there, `img` its `loading="lazy"`);
a capitalised key is a component content calls as `<Name />`. Pages ship no
hydration, so a component in content is rendered once at build time. A
component with a stylesheet has to be reachable from `src/client/main.tsx`,
like every page component.

Three things bite when writing MDX rather than Markdown:

- **`{` starts a JavaScript expression.** A literal brace in prose is `\{`.
  Unescaped, the build fails if the expression does not evaluate, and prints
  its value if it does.
- **HTML is JSX.** `className`, `style={{ ... }}`, self-closed `<br />`, and
  `{/* a comment */}` rather than `<!-- -->`. A `<script>` would be rendered,
  so do not paste one.
- **JSX directly under a line of text is inline.** Leave a blank line before a
  block element, or it lands inside the paragraph above.

### How the blog build fits together

1. `generate:tcm` writes a `*.module.css.d.ts` next to each stylesheet. Components use **named** imports from CSS modules, so these generated files are what lets them typecheck. They are committed; changing a stylesheet without rerunning this fails CI.
2. `build:client` bundles `src/client/main.tsx` for the browser. It doubles as the stylesheet entry — the server build targets node and emits no CSS, so every page component has to be reachable from there for its styles to reach the extracted stylesheet.
3. `build:server` bundles `src/build/build.ts`, which `invoke:ssg` then runs to emit `public/`.
4. `copy:assets` copies static assets into `public/assets/`.

Rspack's **native** CSS support handles both extraction and CSS modules — there is no CssExtractRspackPlugin, css-loader or postcss-loader in the chain.

### What the blog publishes besides pages

Every route is a route, so the feed, the sitemap and the rest are registered in
`build.ts` alongside the pages and written by the same generation:

| route | what it is |
| --- | --- |
| `/rss.xml`, `/sitemap.xml` | as they always were |
| `/robots.txt` | `Allow: /` for `*` and again for a group naming the AI crawlers, plus the `Sitemap:` line |
| `/llms.txt` | [llmstxt.org](https://llmstxt.org/): the site as one Markdown index |
| `/llms-full.txt` | the llms.txt preamble, then every article and fleet in full, newest first |
| `<page path>index.md` | every page as Markdown: `/index.md`, `/post/index.md`, `/post/<slug>/index.md`, `/fleets/index.md`, `/fleets/<slug>/index.md`, `/profile/index.md`, `/activity/index.md` |
| `/.well-known/security.txt` | RFC 9116, contacts are the GitHub and X profiles, `Expires` a year less a day after generation |
| `/.well-known/agent.json` | every machine route above in one JSON manifest; AFN names the path but defines no schema, so it claims neither AFN nor A2A |

Every HTML page has its Markdown twin next to its `index.html`, because the
Cloudflare Worker answers `Accept: text/markdown` with `<path>index.md` for
any page. Each page announces its twin with a `<link rel="alternate"
type="text/markdown">`, next to the one that has always announced the feed.
`Shell` takes a `markdown` prop for it and derives the href from `path`, the
same way it derives og:image — so the two cannot come to name different pages.
Every page passes it; it stays a flag so that a page added without a Markdown
route does not announce a 404. A new page needs both: its route in `build.ts`
and the prop.

Three things about the Markdown are worth knowing before changing it:

- **It is the source, not the page turned back into Markdown.** The HTML the
  page renders is lossy — highlighted code, wrapped tables — so `BlogContent`,
  `FleetContent` and the profile's entities carry the frontmatter-stripped
  source alongside it, and the handlers write that with a short heading block
  in front. Frontmatter does not come along: half its keys are derived rather
  than written. A fleet's slides are rejoined with a blank-line-padded `---`,
  since a `---` directly under text is a setext heading, not a separator.
- **The index pages are lists of the entries' own `.md`.** `handlers/markdown/`
  holds the heading block, the H2 section and the `- [name](url): notes` entry
  that llms.txt and every page's Markdown share, plus the entries more than one
  page lists. Each page's Markdown handler sits next to its page handler in the
  same `generate.tsx` and loads the same data. The activity page's leaves the
  contribution calendar out.
- **Asset links are rewritten to absolute URLs.** The articles write them both
  as `/assets/x.png` and `../../../assets/x.png`, and from an article's own URL
  those resolve to the same place — which is why the pages never needed this. A
  `.md` gets read away from the URL it came from, where neither form means
  anything. `handlers/markdown/absolute-asset-urls.ts` does it, for every
  source that goes into a `.md`.

`llms.txt` links every entry to its `.md` rather than to its page, which is the
point of the file. Its section headings stay in English in both languages
because `## Optional` is the one name the spec gives a meaning to. Descriptions
are collapsed onto one line and cut at 200 characters — several of the older
ones are whole paragraphs, and a newline in a list item ends the item.

The robots.txt group naming the AI crawlers has to keep saying exactly what `*`
says: a crawler that matches a named group ignores `*` entirely.

The home page, the articles and the profile also carry **JSON-LD** in their
`<head>`, through `Shell`'s `jsonLd` prop: `WebSite` + `Blog`, `BlogPosting`
(with an `encoding` naming its `index.md`) and `ProfilePage`. The builders are
in `handlers/structured-data.ts`. `serializeJsonLd` escapes every `<`, since a
title is free text and a `</script>` in one would end the element. Frontmatter
dates must be `YYYY/MM/DD`; anything else fails the build there.

Every page has exactly one `<main>` (Layout's content wrapper), and an article
or a fleet is an `<article>`. No stylesheet selects on those tag names.

h2o needs no configuration for any of this: `.md` is already `text/markdown` in
its built-in table, and everything else here is a plain file under the doc root.
The deploy's `scp -r` copies `.well-known/` along with everything else.

`Accept: text/markdown` on a page's URL is negotiated in the Worker, not h2o. It
fetches `<path>index.md` from the origin and serves that when it exists, and
falls back to the HTML when it does not; HTML responses carry `Vary: Accept`
and a `Link` to the twin. It runs on every host the blog is served on, through
the routes `wrangler.toml` declares; a host left off that list gets neither the
negotiation nor the redirect. The language redirect only fires on the bare and
www hosts — ja. and en. are a language the visitor already chose.

### The dev loop

`pnpm dev` in either app runs `scripts/dev.ts` under tsx. It keeps both bundles
in watch mode, reruns the generation when its input changes, and serves the
generated tree with a live-reload snippet injected into every HTML response.
A change costs roughly **2s** in the blog and **0.1s** in labs.

Ports come from `BLOG_PORT` (default 3000, English takes the next one) and
`LABS_PORT` (default 3002). They are named per app rather than the conventional
`PORT` because the root `pnpm dev` runs both in one shell, where a single
`PORT` would put labs on the blog's.

What reruns depends on what changed:

| changed | blog | labs |
| --- | --- | --- |
| a stylesheet | typings, client bundle, server bundle, generation | both bundles, generation |
| a component | server bundle, generation | server bundle, generation |
| an article or a fleet | generation only | — |
| a static asset | copy | — |

Markdown is why the blog watches directories directly: articles, fleets and
profile entries are read from disk *while generating*, so no bundler ever sees
them change. Labs has no such content — everything it renders is TypeScript and
reaches the server bundle.

Two things about it are worth knowing before changing it:

- **The dev server mounts directories the way h2o does**, and that is the whole
  reason it exists rather than `rspack serve`. Pages are generated into
  `public/ja` and `public/en` with the bundles in `public/assets`, and each
  language is its own host in production with the site at its root. Serving
  `public/` as one root puts the site at `/ja/`, where every root-absolute link
  in it 404s. So the blog gets a port per language rather than one port with an
  `/en` prefix, and a directory requested without its trailing slash gets a 301
  rather than the index, exactly as h2o answers it.
- **OG images are not generated in dev.** There is one per route, each a satori
  layout rasterised by resvg at 1920x1080, and together they are nine of a
  generation's ten seconds. `scripts/dev.ts` sets `SSG_SKIP_OG_IMAGES=1`,
  which `src/build/build.ts` reads to leave those routes unregistered — so
  `<path>ogp.png` 404s in dev. Run `pnpm build` to see them.

The shared parts — the static server, the live-reload transport, the watch and
debounce helpers — live in `build-tool/dev-server` and are imported by both
apps' `scripts/dev.ts`.

### Company logos in the career lists

A work experience's frontmatter may name a `logo`, a file under
`blog/src/assets/static/companies/`. The profile's list and the home page's
timeline both draw it through `CompanyLogo`; an entry without one gets a
monogram tile instead, which is what VOYAGE GROUP and MOSHIMOS have — neither
has a site of its own left to take a mark from. A test fails when a `logo`
names a file that is not there.

The files are each company's own site icon, normalised to 96x96 on white:
opaque icons are only resized, transparent ones are trimmed, fitted to 68px
and centred. The tile stays white in the dark theme because the marks are
drawn for a white page.

### Design tokens

Tokens live in `blog/src/ui/styles/tokens.css`, a plain (non-module) stylesheet keyed off `html` / `html[data-theme="..."]`. Keep them out of `.module.css` files: CSS Modules scopes custom properties to the file that declares them, so a token declared in a module gets a hashed name while `var(--token)` in every other component keeps the literal name and silently stops resolving.

## Development Commands

### Root
```bash
pnpm dev           # blog on :3000/:3001 and labs on :3002, all watching
pnpm dev:blog      # just the blog
pnpm dev:labs      # just labs
pnpm lint          # oxlint
pnpm lint:fix      # oxlint --fix
pnpm format        # oxfmt, writes in place
pnpm format:check  # oxfmt --check
pnpm typecheck     # tsc --noEmit in every package
pnpm test          # vitest in every package that has tests
pnpm audit         # advisories against the lockfile, needs network
pnpm run ci        # all of the above, the way CI runs them
```

`ci` is the one script that needs `pnpm run`: bare `pnpm ci` hits pnpm's own
built-in `ci` command. It used to fail with `ERR_PNPM_CI_NOT_IMPLEMENTED`, which
at least made the mistake obvious; since pnpm 11 it is implemented, so it now deletes
every `node_modules` and reinstalls from the lockfile without ever reaching the
script.

The repo is on **pnpm 12**, pinned through `packageManager`. Settings no longer
come from package.json's `pnpm` field — pnpm has ignored it since 11, warning
about each key it drops — so everything below lives in `pnpm-workspace.yaml`.

Node 26 no longer bundles **corepack**. `pmOnFail` keeps its default,
`download`, which is what still holds the `packageManager` pin locally: a pnpm
that is not 12.26.0 fetches that version and hands over to it rather than
running as itself. The GitHub runner image does still ship corepack, which is
what `corepack enable pnpm` in the workflows picks up.

### Supply-chain settings

All of these are in `pnpm-workspace.yaml`. The file carries no comments, so the
reasoning is here. The
two worth knowing before an install surprises you:

- **`minimumReleaseAge: 10080`** quarantines anything published in the last week,
  and every install re-checks the whole lockfile against it, not just new
  resolutions. So a version that was fine to resolve can still block a
  `--frozen-lockfile` install for its first week. `pnpm install` fails with
  `ERR_PNPM_LOCKFILE_RESOLUTION_VERIFICATION` and names each entry. To take
  something early anyway — a security fix, typically — add it to
  `minimumReleaseAgeExclude` as `name@exact.version`, which is also what
  `pnpm audit --fix` writes.
- **`trustPolicy: no-downgrade`** rejects a version whose publish trail is weaker
  than that of a version published before it. Old releases of a package that
  later adopted trusted publishing trip this without anything being wrong;
  `chokidar@4.0.3` and `semver@6.3.1` are listed under `trustPolicyExclude` for
  exactly that reason. Check the publish dates before adding a third.

Both checks cost registry round-trips on the first install after a lockfile
change, and the verdict is cached afterwards.

A week of quarantine means **the newest release of anything is never the one to
take**. oxfmt and oxlint publish weekly, rspack and webpack nearly as often, and
`@types/node` and `@cloudflare/workers-types` faster still, so their declared
ranges sit one release behind on purpose — `^0.60.0` while 0.61.0 exists, and so
on. Raising a floor to a release younger than a week does not just fail to
resolve, it fails the whole install, including for anyone whose lockfile already
had it. When bumping any of these, check the publish date first and take the
newest release that is already a week old.

Dependencies' install scripts do not run unless the package is listed under
`allowBuilds`, and `strictDepBuilds` makes an unlisted script an error rather
than a warning. The four that ask for one (`@swc/core`, `esbuild`, `msw`,
`workerd`) are all listed as `false`: each ships its platform binary as an
optional dependency and only uses the script to unpack or shortcut to it. So
no dependency script runs anywhere, CI and the deploys included -- they all
install through `.github/actions/setup`, which passes no `--ignore-scripts`
and does not need to.

`verifyDepsBeforeRun: error` means `pnpm run` and `pnpm exec` refuse to start
when `node_modules` has drifted from the lockfile, with
`ERR_PNPM_VERIFY_DEPS_BEFORE_RUN`. Editing a dependency in a package.json and
running a script before installing is the usual way to meet it.

The rest of the file closes smaller gaps:

| setting | why |
| --- | --- |
| `minimumReleaseAgeStrict: true` | an immature pick aborts the install instead of quietly excluding itself |
| `minimumReleaseAgeIgnoreMissingTime: false` | a package the registry reports no publish time for has no maturity, so it does not install |
| `trustLockfile: false` | every lockfile entry is re-checked against both policies on each install, rather than trusting whoever resolved it |
| `blockExoticSubdeps: true` | a transitive manifest cannot bring in a git, http or file spec |
| `verifyStoreIntegrity`, `strictStorePkgContentCheck` | both default to on; named so a stray global config cannot turn them off |

`minimumReleaseAgeExclude` currently holds `wrangler@4.171.0`,
`miniflare@5.20261201.0-beta` and `@cloudflare/workers-utils@0.61.0`. wrangler
4.171.0 is the first release whose miniflare carries ws 8.23
(GHSA-37g9-w4hg-h9qr), and it was taken three hours short of its week. All
three were published on 2026-12-03, so the entries can be deleted.

`pnpm audit` runs in `.github/workflows/audit.yml` (on PRs, on main and daily)
and as the last step of `pnpm run ci`, failing on any advisory at or above
`audit.level` (`low`). It is deliberately its own workflow rather than a job in
`ci.yml`, because every deploy waits on `ci.yml`: an advisory landing against a
transitive dependency should go red, not stop the blog from shipping.

`overrides` in `pnpm-workspace.yaml` pins **rollup** to 4.62.2. From 4.62.3
its prebuilt Linux binary needs GLIBC 2.32, which is newer than the dev machine
(Ubuntu 20.04, GLIBC 2.31) has, so vitest dies with `ERR_DLOPEN_FAILED` on every
`pnpm test`. CI runs on ubuntu-latest and is unaffected — drop the override once
the dev machine is on a newer glibc.

The rest clear advisories that no upgrade of the package depending on them can
reach, because that package pins the vulnerable version or a range below the fix:

| override | why it can't come from upstream | drop it when |
| --- | --- | --- |
| `typed-css-modules>glob` | its newest release asks for glob ^10; the fix is in 14 | typed-css-modules moves to glob 14 |
| `@ladle/react>koa` | its newest release asks for koa ^2; the fix is only in 3.3.1, and no 2.x carries it | ladle moves to koa 3 |

Each is scoped to the one parent that needs it, so nothing else in the tree is
moved. When `pnpm audit` goes red again, check this table before adding a row:
the parent may have caught up.

### Blog (packages/applications/blog/)
```bash
pnpm dev            # watch everything, 日本語 on :3000 and English on :3001
pnpm build          # clean, generate:tcm, client, server, SSG, copy assets
pnpm test           # vitest
pnpm typecheck      # tsc --noEmit
pnpm generate:tcm   # regenerate *.module.css.d.ts
pnpm components-catalogue:serve  # ladle
```

Set `GITHUB_TOKEN` to include the contribution calendar on `/activity/`. Without it the build warns and renders the page without the calendar rather than failing.

### Labs (packages/applications/labs/)
```bash
pnpm --filter labs dev       # watch everything, served on :3002
pnpm --filter labs build     # clean, client, server, SSG
pnpm --filter labs preview   # fastify over an already built public/ on :3000
pnpm --filter labs typecheck
```

Labs is generated the same way the blog is, one size down:

1. `build:client` bundles `src/client/index.ts` into `public/assets/`. Nothing
   loads that JS — the entry exists only to reference each page component so
   its stylesheet import reaches MiniCssExtractPlugin's extracted CSS, which is
   what the pages actually link to.
2. `build:server` bundles `src/build/build.ts` into `dist/`, and `invoke:ssg`
   runs it to write the HTML tree into `public/`.

So `public/` is the site and `dist/` is scaffolding: only `public/` is
deployed. Each route is written as `<route>/index.html`, because h2o serves the
directory — and `/projects/prerender2/`'s speculation rules only prerender the
subpage if the link's URL matches the rule's exactly, trailing slash included.

The stylesheet is content hashed, so its name is only known after `build:client`
has run; the built-assets plugin reads it out of `public/assets/` at generation
time and hands it to the handlers through the router context.

### Worker
```bash
pnpm --filter worker worker:build  # wrangler dry-run bundle
pnpm --filter worker worker:publish
```

## TypeScript

The repo is on **TypeScript 7**, the native port, which changes two things worth
knowing before adding a package or a dependency:

- It no longer includes every `@types/*` package it happens to find under
  `node_modules`. Name `@types/node` in `compilerOptions.types` the way
  ssg-router and build-tool do — importing from `node:` is not
  enough on its own to pull it in.
- Inside `node_modules` it resolves a `.ts`/`.tsx` source ahead of the `.d.ts`
  generated next to it, and `skipLibCheck` only ever skips `.d.ts`. That is why
  `@ladle/react` is redirected to `blog/src/types/ladle.d.ts` through `paths` —
  it publishes its typings as `.tsx`, which do not compile against React 19.

The build configs are TypeScript but no longer go through ts-node, which cannot
drive TypeScript 7's compiler API: rspack reads its config natively, and
webpack-cli reads labs' config through **tsx**, which uses esbuild and so does
not depend on the `typescript` package at all. Both apps' `scripts/dev.ts` run
under tsx for the same reason, and import those configs directly.

## Code Quality

**oxlint** (`.oxlintrc.json`) runs the correctness, suspicious and perf categories with the typescript, unicorn, oxc, react and import plugins. These rules are off:

| rule | why |
| --- | --- |
| `react/react-in-jsx-scope` | every package compiles JSX with the automatic runtime |
| `import/no-unassigned-import` | stylesheets are imported for their side effects |
| `no-underscore-dangle` | `_foo` marks an argument that must be declared but is unused, which is what tsconfig's `noUnusedParameters` expects |
| `no-await-in-loop` | the build steps read and parse content files in sequence on purpose |
| `unicorn/no-array-sort` | every call site sorts an array it just created, so the mutation is not observable |
| `react/no-array-index-key`, in `*.stories.tsx` only | index keys are fine in statically rendered markup that never reorders |

To suppress a single site use `// oxlint-disable-next-line <rule> -- why`, and always give the reason — keep it on one line, or the directive applies to the comment instead of the code.

**Comments are banned** in every file the repo owns, and `pnpm lint` enforces it
in two halves. What a comment would have said goes into a name, a type, a test
or this file. `pnpm lint:fix` deletes them.

- **JS and TS** are checked by `local/no-comments`, an oxlint JS plugin in
  `oxlint/no-comments.mjs`. Its fix may need a second run when several comments
  sit on adjacent lines. Instructions to a tool survive, listed in
  `TOOL_DIRECTIVES` there: `oxlint-disable` and `oxlint-enable`,
  `@ts-expect-error` / `@ts-ignore` / `@ts-nocheck`, `/// <reference>`,
  `#__PURE__`, webpack magic comments and `@vitest-environment`. The reason
  after `--` in an oxlint directive is the one place prose is still allowed.
- **CSS, JSON, YAML and shell** are checked by
  `oxlint/no-comments-outside-oxlint.mjs`, a script with one scanner and a table
  of the four syntaxes. It reads every file git tracks or would track. It keeps
  a shebang, a `# shellcheck` directive, and the `# v1.2.3` after a pinned
  action's SHA, which is what tells Dependabot and a reader which release the
  SHA is. It does not look inside a YAML block scalar or a heredoc, so a `#`
  line in a workflow's `run: |` script is not caught.

`wrangler.toml`, `ops/h2o.conf`, `.gitignore`, the MDX content and the HTML
under `src/assets/` are not checked.

**oxfmt** (`.oxfmtrc.json`) formats JS/TS with tabs, an 80 column target and double quotes. It deliberately skips:

- **markdown and MDX** — these are published articles; formatting them would rewrite content
- **CSS** — the stylesheets are hand-indented with 4 spaces and are load-bearing
- **package.json** — pnpm owns the formatting of those
- **`src/assets/`** — the HTML in there is demo pages embedded in articles, hand
  written and hand formatted, the same as the markdown around them

## Deployment

A push to main runs `.github/workflows/main.yml`: `ci.yml` first, then the deploys, each of which only starts once CI has passed. The deploys are reusable workflows that can also be run on their own:

| workflow | ships | also runs |
| --- | --- | --- |
| `deploy_blog.yml` | the blog's `public/` to the VPS over scp, where h2o serves it | nightly at 03:00 JST to refresh the contribution calendar, and on demand |
| `deploy_labs.yml` | labs' `public/` into `/var/www/labs/public/` | on demand |
| `deploy_worker.yml` | the Worker, with `wrangler deploy` | on demand; from `main.yml` only when the push touched `packages/applications/worker/`, the lockfile or the workspace file |

Each deploy job has its own `concurrency` group, so a nightly or manual run queues behind the one a push started rather than racing it. All of them read their secrets from the **Production** environment: `VPS_SECRET_KEY` and `SSH_*` for the VPS, `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` for the Worker.

Every host is proxied by Cloudflare, so both VPS deploys end by purging its
cache through `.github/actions/purge-cloudflare-cache`: the blog purges the
bare, www, ja. and en. hosts, labs purges only its own. The zone ID is written into the
workflows; the one secret is `CLOUDFLARE_CACHE_PURGE_TOKEN`, a token with
nothing but Zone > Cache Purge on shinyaigeek.dev — kept apart from the Worker's token
so that a job running a full dependency install cannot deploy the Worker. A
failed purge fails the deploy after the files have already landed: rerunning
it is safe. The Worker's routes are declared in `wrangler.toml`, and a deploy sets exactly those. `ops/` holds the older shell-script equivalents plus the h2o config.

Neither VPS deploy creates its target directory — scp will not create the parent — and neither installs `ops/h2o.conf`. That still goes up by hand with `ops/update-h2o.sh`, followed by an h2o reload.

Actions are pinned to a commit SHA with the version in a trailing comment. Bump both together.
