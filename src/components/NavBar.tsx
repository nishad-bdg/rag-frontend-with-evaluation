"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { getHealth } from "@/lib/api";

const LINKS = [
  { href: "/", label: "Ask" },
  { href: "/evaluation", label: "Evaluation" },
];

export function NavBar() {
  const path = usePathname();
  const [online, setOnline] = useState<boolean>();

  useEffect(() => {
    getHealth().then(
      () => setOnline(true),
      () => setOnline(false),
    );
  }, [path]);

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
        <span className="text-lg font-bold">DocQ&amp;A</span>
        <nav aria-label="Main" className="flex gap-1">
          {LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="rounded-md px-3 py-1.5 text-sm text-muted aria-[current=page]:bg-accent aria-[current=page]:text-white"
            >
              {label}
            </Link>
          ))}
        </nav>
        <span role="status" className="ml-auto flex items-center gap-2 text-sm text-muted">
          {online !== undefined && (
            <>
              <span aria-hidden className={`size-2 rounded-full ${online ? "bg-green-500" : "bg-red-500"}`} />
              {online ? "Backend online" : "Backend offline"}
            </>
          )}
        </span>
      </div>
    </header>
  );
}
