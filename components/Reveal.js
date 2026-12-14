"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll(".rv:not(.in)");
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))),
      { threshold: 0.12 }
    );
    els.forEach((el) => {
      const sibs = [...(el.parentElement?.children || [])].filter((c) => c.classList.contains("rv"));
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 90 + "ms";
      io.observe(el);
    });
    return () => io.disconnect();
  }, [path]);
  return null;
}
