"use client";
import { usePathname } from "next/navigation";
// Public chrome (header, footer, floating buttons) is hidden on the admin panel and printable invoices.
export default function HideOnAdmin({ children }) { const p = usePathname() || ""; return /^\/(admin|invoice)(\/|$)/.test(p) ? null : children; }
