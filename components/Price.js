"use client";
import { useCurrency } from "./Currency";
export default function Price({ aed, sku }) {
  const { code, fmt, price } = useCurrency();
  return <><span className="num">{fmt(price(sku, aed))}</span><small>{code}</small></>;
}
