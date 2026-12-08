import type { Category, Media, Money, Product, ProductVariant } from "@/registry/cartframe/lib/commerce"
import { demoNotes, type StoreConfig } from "@/registry/cartframe/lib/store"

// Demo catalog "Northfold" (knitwear and textiles). Prices and stock are test data, not real offers.
// Images: none ship with this file. Put your own at public/demo/northfold/<file> (sizes below) or generate placeholders;
// the Cartframe preview's photos are preview-only test material and are not part of the registry.

export const eur = (amount: number): Money => ({ amount, currencyCode: "EUR" })

export function fixtureMedia(dir: string, file: string, alt: string, width: number, height: number): Media {
  return { url: `/demo/${dir}/${file}`, alt, width, height }
}

/** Builds a variant whose id and title derive from its option values. */
export function fixtureVariant(
  productId: string,
  selectedOptions: Record<string, string>,
  rest: Omit<ProductVariant, "id" | "title" | "selectedOptions">,
): ProductVariant {
  const values = Object.values(selectedOptions)
  return {
    id: `${productId}-${values.join("-").toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    title: values.join(" / "),
    selectedOptions,
    ...rest,
  }
}

const m = (file: string, alt: string, w: number, h: number) => fixtureMedia("northfold", file, alt, w, h)
const v = fixtureVariant

const sizes = (id: string, price: number, stock: Record<string, number>): ProductVariant[] =>
  Object.entries(stock).map(([Size, q]) =>
    v(id, { Size }, { price: eur(price), availability: q === 0 ? "out_of_stock" : q <= 3 ? "low_stock" : "in_stock", quantityAvailable: q }),
  )

export const demoCategories: Category[] = [
  { handle: "knitwear", title: "Knitwear", image: m("sweater-stool.jpg", "Stacked brown knit sweaters on a wooden stool", 667, 1000) },
  { handle: "shirts", title: "Shirts", image: m("overshirt-branch.jpg", "Linen shirt hanging from a branch", 667, 1000) },
  { handle: "accessories", title: "Accessories", image: m("belt-trio.jpg", "Three leather belts on a dark surface", 750, 1000) },
  { handle: "home", title: "Home", image: m("throw-knit.jpg", "Folded chunky knit throw on a shelf", 1000, 561) },
]

const care = { title: "Care", body: "Hand wash cold with wool detergent and dry flat away from heat. Store folded." }
const shipping = { title: "Shipping and returns", body: "Demo store: no orders are shipped. A real store states its delivery times and return window here." }

export const demoProducts: Product[] = [
  {
    id: "sweater",
    handle: "speckled-crew-sweater",
    title: "Speckled Crew Sweater",
    description: "A relaxed crew neck in speckled lambswool with ribbed cuffs and hem. Warm without bulk.",
    kind: "physical",
    category: "knitwear",
    images: [
      m("sweater-stack.jpg", "Folded speckled grey sweater on a stack of knitwear", 1000, 668),
      m("sweater-stool.jpg", "Stacked brown knit sweaters on a wooden stool", 667, 1000),
    ],
    options: [{ name: "Size", values: ["S", "M", "L", "XL"] }],
    variants: sizes("sweater", 12900, { S: 8, M: 12, L: 2, XL: 0 }),
    specs: [{ label: "Fit", value: "Relaxed, true to size" }, { label: "Material", value: "100% lambswool" }],
    details: [{ title: "Materials", body: "Lambswool spun and knitted in small batches; speckles come from dyed fibre blended into the yarn." }, care, shipping],
  },
  {
    id: "overshirt",
    handle: "linen-overshirt",
    title: "Linen Overshirt",
    description: "A washed linen overshirt with a band collar and a soft, slightly crumpled hand.",
    kind: "physical",
    category: "shirts",
    images: [
      m("overshirt-hanger.jpg", "Natural linen shirt on a wooden hanger", 667, 1000),
      m("overshirt-branch.jpg", "Linen shirt hanging from a branch", 667, 1000),
    ],
    options: [{ name: "Size", values: ["S", "M", "L", "XL"] }],
    variants: sizes("overshirt", 9800, { S: 3, M: 10, L: 9, XL: 5 }),
    specs: [{ label: "Fit", value: "Boxy, size down for a closer fit" }, { label: "Material", value: "100% washed linen" }],
    details: [{ title: "Materials", body: "Mid-weight European linen, garment washed for softness." }, { title: "Care", body: "Machine wash at 30 °C, line dry, iron while damp." }, shipping],
  },
  {
    id: "cardigan",
    handle: "rib-knit-cardigan",
    title: "Rib Knit Cardigan",
    description: "A cropped cardigan in a deep cherry rib knit with five horn-look buttons.",
    kind: "physical",
    category: "knitwear",
    images: [m("cardigan-red.jpg", "Red rib knit cardigan on a hanger", 750, 1000)],
    options: [{ name: "Size", values: ["S", "M", "L"] }],
    variants: sizes("cardigan", 11500, { S: 6, M: 0, L: 4 }),
    specs: [{ label: "Fit", value: "Cropped, relaxed shoulder" }, { label: "Material", value: "Wool and cotton blend" }],
    details: [care, shipping],
  },
  {
    id: "scarf",
    handle: "chunky-knit-scarf",
    title: "Chunky Knit Scarf",
    description: "A long, open-stitch scarf in rust orange, knitted from thick wool yarn.",
    kind: "physical",
    category: "accessories",
    images: [m("scarf-orange.jpg", "Orange chunky knit scarf worn over a brown coat", 1000, 667)],
    options: [{ name: "Size", values: ["One size"] }],
    variants: sizes("scarf", 5900, { "One size": 14 }),
    specs: [{ label: "Length", value: "190 cm" }],
    details: [care, shipping],
  },
  {
    id: "beanie",
    handle: "striped-rib-beanie",
    title: "Striped Rib Beanie",
    description: "A fold-up rib beanie in cream with ochre stripes.",
    kind: "physical",
    category: "accessories",
    images: [m("beanie-stripe.jpg", "Cream beanie with ochre stripes on folded knitwear", 667, 1000)],
    options: [{ name: "Size", values: ["One size"] }],
    variants: sizes("beanie", 3500, { "One size": 20 }),
    specs: [{ label: "Material", value: "Merino wool" }],
    details: [care, shipping],
  },
  {
    id: "socks",
    handle: "striped-wool-socks",
    title: "Striped Wool Socks",
    description: "Thick house socks with a cushioned sole and contrast stripes.",
    kind: "physical",
    category: "accessories",
    images: [m("socks-stripe.jpg", "Striped wool socks on a sunlit wooden floor", 1000, 667)],
    options: [{ name: "Size", values: ["36–39", "40–43", "44–46"] }],
    variants: sizes("socks", 1900, { "36–39": 30, "40–43": 24, "44–46": 12 }),
    specs: [{ label: "Material", value: "Wool, nylon reinforced heel and toe" }],
    details: [care, shipping],
  },
  {
    id: "belt",
    handle: "leather-belt",
    title: "Leather Belt",
    description: "A full-grain leather belt with a brushed steel buckle, in three colours.",
    kind: "physical",
    category: "accessories",
    images: [
      m("belt-trio.jpg", "Tan, olive and slate leather belts with steel buckles", 750, 1000),
      m("belt-pair.jpg", "Leather belts laid side by side", 750, 1000),
    ],
    options: [
      { name: "Colour", values: ["Tan", "Olive", "Slate"] },
      { name: "Length", values: ["85 cm", "95 cm", "105 cm"] },
    ],
    variants: ["Tan", "Olive", "Slate"].flatMap((Colour) =>
      ["85 cm", "95 cm", "105 cm"].map((Length) => {
        const q = Colour === "Olive" && Length === "105 cm" ? 0 : Colour === "Slate" && Length === "85 cm" ? 2 : 10
        return v("belt", { Colour, Length }, { price: eur(6900), availability: q === 0 ? "out_of_stock" : q <= 3 ? "low_stock" : "in_stock", quantityAvailable: q })
      }),
    ),
    specs: [{ label: "Width", value: "3.5 cm" }, { label: "Material", value: "Full-grain leather" }],
    details: [{ title: "Care", body: "Wipe clean; condition the leather twice a year." }, shipping],
  },
  {
    id: "throw",
    handle: "hand-knit-throw",
    title: "Hand-Knit Throw",
    description: "A heavy marled throw, hand-knitted in a chunky stitch for sofa or bed.",
    kind: "physical",
    category: "home",
    images: [m("throw-knit.jpg", "Folded chunky knit throw on a shelf", 1000, 561)],
    options: [{ name: "Size", values: ["130 × 170 cm"] }],
    variants: sizes("throw", 14900, { "130 × 170 cm": 4 }),
    specs: [{ label: "Material", value: "Wool blend" }, { label: "Weight", value: "1.8 kg" }],
    details: [care, shipping],
  },
  {
    id: "tote",
    handle: "canvas-tote",
    title: "Canvas Tote",
    description: "A heavyweight black cotton canvas tote with long shoulder straps.",
    kind: "physical",
    category: "accessories",
    images: [m("tote-black.jpg", "Black canvas tote hanging on a wooden coat stand", 1000, 1000)],
    options: [{ name: "Colour", values: ["Black"] }],
    variants: [v("tote", { Colour: "Black" }, { price: eur(2900), availability: "in_stock", quantityAvailable: 40 })],
    specs: [{ label: "Size", value: "38 × 42 cm" }, { label: "Material", value: "12 oz cotton canvas" }],
    details: [{ title: "Care", body: "Spot clean or machine wash cold." }, shipping],
  },
]

export const demoFeature = {
  image: m("hero-rack.jpg", "Shirts in green, ochre and pastel tones on a clothing rail", 1800, 1200),
  eyebrow: "Autumn edit",
  heading: "Made to be worn every day",
  body: "Knitwear, linen and leather goods in a small, considered range.",
  cta: "Shop the collection",
}

export const northfoldStore: StoreConfig = {
  slug: "northfold",
  name: "Northfold",
  tagline: "Knitwear, linen and leather goods",
  layout: "boutique",
  categories: demoCategories,
  products: demoProducts,
  campaign: demoFeature,
  noun: "product",
  pageSize: 8,
  currencyCode: "EUR",
  cartTitle: "Cart",
  addLabel: "Add to cart",
  orderNote: "Shipping and taxes are calculated at checkout.",
  ...demoNotes,
}
