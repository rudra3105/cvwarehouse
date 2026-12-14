"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { waLink } from "@/lib/content";
export default function MobileBar() {
  const path = usePathname();
  if (/^\/(admin|checkout|account|sign-in|register)/.test(path)) return null;
  return (
    <div className="mbar" role="navigation" aria-label="إجراءات سريعة">
      <a href={waLink()} target="_blank" rel="noopener noreferrer" className="wa2">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.7-5.3A8.4 8.4 0 1 1 21 11.5Z" /></svg>
        واتساب
      </a>
      <Link href="/pricing" className="go">اختر باقتك ←</Link>
    </div>
  );
}
