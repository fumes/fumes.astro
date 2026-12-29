## Fumes website features

- [x] microformats. [example test here](https://search.google.com/structured-data/testing-tool#url=http%3A%2F%2Ffumes.junglestar.org%2Fstudies%2Fform)

- [x] ultra simple [codepen-geek](http://codepen.io/rokma/full/pJBXbg/) responsive logo.

- [x] smart [inline svg icons](https://github.com/eduardoboucas/eduardoboucas.github.io/tree/master/_includes/svg).

- [x] post thumbs. Front-matter declared.

- [x] chrome standalone web app functionality (android only :().

- [x] photographer indexes and navigation.

- [x] open graph.

- [x] attribution footnotes ["APPEND to copy action"](https://www.jitbit.com/alexblog/230-javascript-injecting-extra-info-to-copy-pasted-text/) via inlined vanilla js.

- [x] twitter [cards](https://github.com/merlos/jekyll-auto-image#example-using-twitter-cards) ([tested here..](https://cards-dev.twitter.com/validator)).

- [x] SSL/https thanks to Netlify.

- [x] responsive videos without plugins thanks to [Eduardo Boucas] adapted (https://eduardoboucas.com/blog/2016/12/21/responsive-video-embeds-jekyll.html)

- [x] Reading time estimates. Same count as [eleventy-plugin-reading-time](https://github.com/johanbrook/eleventy-plugin-reading-time) by Johan Brook.


## Fumes development technologies

- [Astro](https://astro.build/), static output, articles in MDX

- fumes-style-system: plain modern CSS in `src/styles/fumes_style_system`

- pnpm, Biome, TypeScript

- Netlify

## Setup

```sh
pnpm install
```

## Dev time

| command | what it does |
| --- | --- |
| `pnpm dev` | local site |
| `pnpm build` | builds the site into `dist` |
| `pnpm buildwithtest` | checks the types, then builds |
| `pnpm format` | formats the code |
| `pnpm lint` | lints the code |
| `pnpm avif` | makes the missing AVIF images |

### Add an article

1. Make the photos in all the widths with [Grinder](https://github.com/toybreaker/grinder), and put them in `public/assets`.
2. Run `pnpm avif`. It writes an `.avif` next to each `.jpg`.
3. Add an `.mdx` file in `src/content/articles`.

In an article:

```mdx
<Photo name="-02" caption="optional" />
<Video url="https://www.youtube.com/embed/..." width="740" height="416" />
```

`name` is added to the `image` prefix of the front matter. Use `src` for any other photo. The build stops if a photo is missing.

### Search

Index pages have a search row under the header, articles have it at their end, before the copyright. It searches the articles with [Pagefind](https://pagefind.app/), through [astro-pagefind](https://github.com/shishkin/astro-pagefind).

- `pnpm build` makes the index, in `dist/pagefind`. Nothing to do when adding an article.
- `pnpm dev` searches the index of the last build. Run `pnpm build` once to have one.
- Only the article text, title, people and tags are searched: see the `data-pagefind-` attributes in `src/pages/[tag]/[slug].astro`.
- The interface is ours: `src/components/Search.astro` and `src/scripts/search.ts`.

### Style system

Layers, from weak to strong: `reset, tokens, base, layout, components, themes, utilities`.

- Colors, spaces and type sizes are in `tokens.css`. Change them there.
- One file per component, in `components/`.
- Names, for classes and variables, use only underscores: `--color_link`, `.card_title`.

### Icons

The originals are in `artwork/icons`. The site uses the sprite in `src/components/IconSprite.astro`.

## To do

- [ ] licenses management: use licenses.yml

- [ ] post count in footer

- [ ] handy prev / next articles navigation.

- [ ] print.css

- [ ] [google authors](http://milanaryal.com/2015/integrating-social-meta-tags-into-jekyll/#integrating-google-authorship-into-jekyll)

- [ ] [Google Author Rich Snippets](http://davidensinger.com/2013/05/setting-up-google-author-rich-snippets/)


## One day:

- [ ] use [eleventy-img](https://github.com/11ty/eleventy-img)
- [ ] install service workers

- [ ] mailchimp

- [ ] merchandise

- [ ] PDFs | ebooks
