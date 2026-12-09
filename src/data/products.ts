export type ProductCategory = "chips" | "jars" | "sweets";
export type SpiceLevel = "mild" | "medium" | "fiery" | "sweet";

export type Product = {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: ProductCategory;
  spiceLevel: SpiceLevel;
  weightLabel: string;
  price: number;
  compareAtPrice?: number;
  image: string;
  accent: string;
  badge?: string;
  stock: number;
  isFeatured: boolean;
  ingredients: string;
};

export const signatureProducts: Product[] = [
  {
    id: 1,
    slug: "banana-chips-traditional-style",
    name: "Banana Chips",
    subtitle: "Traditional Style · 150 g",
    description:
      "Thinly sliced raw Kerala Nendran bananas kettle-cooked in pure coconut oil and lightly dusted with sea salt and turmeric. Crisp, golden, and unmistakably nostalgic.",
    category: "chips",
    spiceLevel: "mild",
    weightLabel: "150 g",
    price: 110,
    compareAtPrice: 130,
    image: "banana-traditional",
    accent: "#b4cd72",
    badge: "KB Choice",
    stock: 84,
    isFeatured: true,
    ingredients: "Kerala Nendran Bananas, Pure Coconut Oil, Turmeric, Sea Salt.",
  },
  {
    id: 2,
    slug: "banana-chips-green-kanthari",
    name: "Banana Chips",
    subtitle: "Green Kanthari · 150 g",
    description:
      "Golden Nendran banana chips tossed with crushed bird’s eye green kanthari chillies, curry leaves, and garlic. A sharp, vibrant Kerala heat that sneaks up cleanly.",
    category: "chips",
    spiceLevel: "fiery",
    weightLabel: "150 g",
    price: 99,
    compareAtPrice: 115,
    image: "banana-kanthari",
    accent: "#98b54f",
    badge: "Fiery Heat",
    stock: 62,
    isFeatured: true,
    ingredients:
      "Nendran Bananas, Coconut Oil, Green Kanthari Chilli, Curry Leaves, Sea Salt.",
  },
  {
    id: 3,
    slug: "banana-chips-sweet-ripened",
    name: "Banana Chips",
    subtitle: "Sweet Ripened · 150 g",
    description:
      "Naturally sweet, sun-ripened Nendran bananas sliced thick and fried crisp for caramelized edges and mellow tropical richness—no refined sugar needed.",
    category: "chips",
    spiceLevel: "sweet",
    weightLabel: "150 g",
    price: 110,
    image: "banana-sweet",
    accent: "#efd06c",
    stock: 54,
    isFeatured: true,
    ingredients: "Ripened Nendran Bananas, Pure Coconut Oil.",
  },
  {
    id: 4,
    slug: "banana-chips-french-salt-pepper",
    name: "Banana Chips",
    subtitle: "French Salt & Pepper · 150 g",
    description:
      "Our crunchiest Nendran batch seasoned with flaky sea salt and freshly cracked Malabar black pepper. Balanced, aromatic, and built for chai-time bowls.",
    category: "chips",
    spiceLevel: "medium",
    weightLabel: "150 g",
    price: 99,
    image: "banana-pepper",
    accent: "#a9cfca",
    stock: 71,
    isFeatured: true,
    ingredients:
      "Nendran Bananas, Coconut Oil, Cracked Malabar Black Pepper, Sea Salt.",
  },
  {
    id: 5,
    slug: "kerala-maduraseva-traditional",
    name: "Kerala Maduraseva",
    subtitle: "Traditional Style · 170 g",
    description:
      "Crunchy golden sev strands coated in warm palm jaggery, cardamom, and dry ginger. Sweet, spiced, and impossible to stop after one handful.",
    category: "sweets",
    spiceLevel: "sweet",
    weightLabel: "170 g",
    price: 65,
    image: "maduraseva",
    accent: "#d9a9bf",
    badge: "Classic Sweet",
    stock: 95,
    isFeatured: true,
    ingredients:
      "Gram Flour, Rice Flour, Palm Jaggery, Cardamom, Dry Ginger, Coconut Oil.",
  },
  {
    id: 6,
    slug: "pepper-peanut-candy",
    name: "Pepper Peanut Candy",
    subtitle: "Peanuts, jaggery & black pepper · 150 g",
    description:
      "Roasted crunchy peanuts bound in dark Kerala jaggery and finished with a crack of black pepper for a bold sweet-heat snap.",
    category: "sweets",
    spiceLevel: "medium",
    weightLabel: "150 g",
    price: 85,
    image: "peanut-candy",
    accent: "#ddbd92",
    stock: 48,
    isFeatured: true,
    ingredients: "Roasted Peanuts, Cane & Palm Jaggery, Malabar Black Pepper.",
  },
];

export const jarProducts: Product[] = [
  {
    id: 7,
    slug: "sweet-potato-kandhari-stick",
    name: "Sweet Potato Kandhari Stick",
    subtitle: "Sweet potato with Kandhari chilli · 180 g",
    description:
      "Crisp hand-cut sweet potato sticks glazed with fiery green kanthari spice in a reusable pantry jar.",
    category: "jars",
    spiceLevel: "fiery",
    weightLabel: "180 g",
    price: 120,
    image: "sweet-potato-kandhari-stick",
    accent: "#e1dccf",
    badge: "Jar Pack",
    stock: 40,
    isFeatured: false,
    ingredients:
      "Sweet Potato, Coconut Oil, Kanthari Chilli, Curry Leaves, Rock Salt.",
  },
  {
    id: 8,
    slug: "chilli-potato-stick",
    name: "Chilli Potato Stick",
    subtitle: "Potato sticks with chilli · 180 g",
    description:
      "Matchstick potato crunch tossed in Kashmiri red chilli, roasted cumin, and sea salt. A crowd-favourite jar that disappears first.",
    category: "jars",
    spiceLevel: "medium",
    weightLabel: "180 g",
    price: 115,
    image: "chilli-potato-stick",
    accent: "#f4e5c7",
    badge: "Bestseller",
    stock: 56,
    isFeatured: false,
    ingredients: "Potatoes, Cold-Pressed Oil, Red Chilli, Cumin, Sea Salt.",
  },
  {
    id: 9,
    slug: "black-sesame-balls",
    name: "Black Sesame Balls",
    subtitle: "Black sesame and jaggery · 200 g",
    description:
      "Slow-roasted black sesame seeds hand-rolled with rich molten jaggery and a pinch of dry ginger—traditional Ellunda crafted in small batches.",
    category: "sweets",
    spiceLevel: "sweet",
    weightLabel: "200 g",
    price: 130,
    image: "black-sesame-balls",
    accent: "#eadcc6",
    stock: 44,
    isFeatured: false,
    ingredients: "Black Sesame Seeds, Unrefined Jaggery, Cardamom, Dry Ginger.",
  },
  {
    id: 10,
    slug: "white-sesame-balls",
    name: "White Sesame Balls",
    subtitle: "Traditional white sesame sweets · 200 g",
    description:
      "Nutty toasted white sesame spheres sweetened with golden jaggery for a delicate, crisp bite after meals or with evening tea.",
    category: "sweets",
    spiceLevel: "sweet",
    weightLabel: "200 g",
    price: 130,
    image: "white-sesame-balls",
    accent: "#eadcc6",
    stock: 38,
    isFeatured: false,
    ingredients: "White Sesame Seeds, Golden Jaggery, Green Cardamom.",
  },
  {
    id: 11,
    slug: "jackfruit-chips",
    name: "Jackfruit Chips",
    subtitle: "Crisp jackfruit slices · 150 g",
    description:
      "Seasonal Kerala Chakka Varatti chips—hand-shredded raw jackfruit pods fried in pure coconut oil with just a pinch of sea salt.",
    category: "jars",
    spiceLevel: "mild",
    weightLabel: "150 g",
    price: 145,
    image: "jackfruit-chips",
    accent: "#f4e5c7",
    badge: "Seasonal",
    stock: 32,
    isFeatured: false,
    ingredients: "Raw Kerala Jackfruit, Pure Coconut Oil, Sea Salt.",
  },
  {
    id: 12,
    slug: "potato-pudina-stick",
    name: "Potato Pudina Stick",
    subtitle: "Mint-flavoured potato sticks · 180 g",
    description:
      "Feather-light potato sticks coated in garden mint, tang, and gentle black salt for a bright, cooling crunch.",
    category: "jars",
    spiceLevel: "mild",
    weightLabel: "180 g",
    price: 110,
    image: "potato-pudina-stick",
    accent: "#e1dccf",
    stock: 49,
    isFeatured: false,
    ingredients:
      "Potatoes, Cold-Pressed Oil, Dried Mint (Pudina), Amchur, Black Salt.",
  },
  {
    id: 13,
    slug: "sweet-potato-stick",
    name: "Sweet Potato Stick",
    subtitle: "Crisp sweet potato sticks · 180 g",
    description:
      "Naturally sweet crimson sweet potato crisps cut into thin batons and lightly salted to let the earthy sweetness shine.",
    category: "jars",
    spiceLevel: "mild",
    weightLabel: "180 g",
    price: 115,
    image: "sweet-potato-stick",
    accent: "#e1dccf",
    stock: 51,
    isFeatured: false,
    ingredients: "Sweet Potato, Pure Coconut Oil, Sea Salt.",
  },
];

export const catalog: Product[] = [...signatureProducts, ...jarProducts];

const rupeeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatRupees(amount: number): string {
  return rupeeFormatter.format(amount);
}

export function getProductBySlug(slug: string): Product | undefined {
  return catalog.find((item) => item.slug === slug);
}

export function getProductById(id: number): Product | undefined {
  return catalog.find((item) => item.id === id);
}
