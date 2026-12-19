"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
export default function Tracker() {
  const path = usePathname();
  useEffect(() => {
    if (!path || /^\/(admin|api)/.test(path)) return;
    try {
      let sid = localStorage.getItem("cvw_sid"); if (!sid) { sid = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); localStorage.setItem("cvw_sid", sid); }
      const body = JSON.stringify({ path, ref: document.referrer, sid });
      if (!(navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" })))) fetch("/api/track", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
    } catch {}
  }, [path]);
  return null;
}
