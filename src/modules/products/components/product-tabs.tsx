import { Tabs } from "@/components/ui/tabs";

export function ProductTabs() {
  return (
    <Tabs label="Products" items={[
      { href: "/products", label: "Products" },
      { href: "/products/categories", label: "Categories" },
      { href: "/products/units", label: "Units" },
    ]} />
  );
}
