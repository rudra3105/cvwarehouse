"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { currencies } from "@/lib/content";
const Ctx = createContext({ code: "AED", set() {}, fmt: (n) => n, price: (s, f) => f });
export function CurrencyProvider({ children }) {
  const [code, setCode] = useState("AED");
  const [prices, setPrices] = useState({});
  useEffect(() => { fetch("/api/products").then((r) => r.json()).then(setPrices).catch(() => {}); }, []);
  useEffect(() => {
    try { const c = localStorage.getItem("cur"); if (c && currencies.some((x) => x.code === c)) setCode(c); } catch {}
  }, []);
  const set = (c) => { setCode(c); try { localStorage.setItem("cur", c); } catch {} };
  const fmt = (aed) => {
    const r = currencies.find((x) => x.code === code)?.rate ?? 1;
    const v = aed * r;
    return Math.round(v).toLocaleString("en-US");
  };
  return <Ctx.Provider value={{ code, set, fmt, price: (sku, f) => (sku && prices[sku] !== undefined ? prices[sku] : f) }}>{children}</Ctx.Provider>;
}
export const useCurrency = () => useContext(Ctx);
