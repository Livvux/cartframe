# Cartframe Free

Editable React storefront components, commerce blocks and themes, distributed as source through the shadcn registry. Build the interface around your own backend, without taking on a new storefront framework.

- [Try 25 components and copy the React examples](https://getcartframe.com/components)
- [Try the Northfold demo](https://getcartframe.com/demo/northfold)
- [Compare five demo stores](https://getcartframe.com/demo)
- [Browse blocks](https://getcartframe.com/blocks)
- [Read the Next.js and Vite quickstart](https://getcartframe.com/docs)

## Shop sections

The storefront install includes six sections. Each works with Northfold, Corner Supply and Emberfall.

- [Compare products](https://getcartframe.com/components#product-comparison) by specification and hide identical rows.
- [Show related products](https://getcartframe.com/components#related-products) with keyboard controls and touch scrolling.
- [Switch campaigns](https://getcartframe.com/components#campaign-slider) without autoplay.
- [Group shop links](https://getcartframe.com/components#mega-menu) with a featured product.
- [Build footer columns](https://getcartframe.com/components#footer-columns) from the same link groups.
- [Answer shop questions](https://getcartframe.com/components#shop-faq) with native disclosures.

## Install

In a shadcn-enabled React project, add this entry to the `registries` object in `components.json`:

```json
{
  "@cartframe": "https://getcartframe.com/r/{name}.json"
}
```

```bash
pnpm dlx shadcn@4.24.1 add @cartframe/core @cartframe/storefront @cartframe/theme-northfold
```

Install any of the five page blocks separately, for example:

```bash
pnpm dlx shadcn@4.24.1 add @cartframe/block-product
```

The registry also offers `theme-corner-supply` and `theme-emberfall`. The library includes a demo commerce adapter for trying the flow. It does not process payments, and demo images are not distributed with the registry. Follow the [quickstart](https://getcartframe.com/docs) to use your own media and adapter.

## Build the registry

With Node.js 24 and pnpm 12:

```bash
pnpm install --frozen-lockfile
pnpm build
```

The generated registry is in `public/r/`. There is no npm package to install: the registry copies source into your project.

## License

The free library is [MIT-licensed](./LICENSE). This repository does not include the marketing website, commercial templates, or demo media.
