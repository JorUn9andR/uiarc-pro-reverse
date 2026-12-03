import raw from "../data/catalog.json";

export interface CatalogItem {
  slug: string;
  title: string;
  description: string;
  categories: string[];
  dependencies: string[];
  kind?: "component" | "block";
}

export interface CatalogGroup {
  title: string;
  items: CatalogItem[];
}

interface RawCatalog {
  docs: { slug: string; title: string }[];
  components: CatalogGroup[];
  blocks: CatalogGroup[];
  special: CatalogGroup[];
}

const catalog = raw as unknown as RawCatalog;

export const docs = catalog.docs;
const withKind = (groups: CatalogGroup[], kind: "component" | "block"): CatalogGroup[] =>
  groups.map((group) => ({ ...group, items: group.items.map((item) => ({ ...item, kind })) }));

export const componentGroups = withKind(catalog.components, "component");
export const blockGroups = withKind(catalog.blocks, "block");
/** The fourth sidebar section: effects, docks, illustrations. */
export const specialGroups = withKind(catalog.special ?? [], "component");

export const components = [...componentGroups, ...specialGroups].flatMap((group) => group.items);
export const blocks = blockGroups.flatMap((group) => group.items);

export const items = [...components, ...blocks];

export function findComponent(slug: string) {
  return components.find((item) => item.slug === slug);
}

export function findBlock(slug: string) {
  return blocks.find((item) => item.slug === slug);
}

export function groupOf(slug: string, kind: "component" | "block") {
  const groups = kind === "component" ? [...componentGroups, ...specialGroups] : blockGroups;
  return groups.find((group) => group.items.some((item) => item.slug === slug))?.title ?? "";
}
