import type { ComponentProps } from "react";
import { ProductCardView } from "./ProductCardView";
import { cardProduct } from "./card-product";

/*
  No "use client": rendered from a server page this runs on the server and
  trims the product before it crosses into the client card; imported by a
  client component it is just part of that bundle.
*/
export function ProductCard({ product, ...rest }: ComponentProps<typeof ProductCardView>) {
  return <ProductCardView product={cardProduct(product)} {...rest} />;
}
