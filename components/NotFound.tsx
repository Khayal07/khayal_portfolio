"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useI18n } from "@/components/LanguageProvider";
import { portfolio } from "@/data/portfolio";

const TYPE_MS = 38;

const noSubscription = () => () => {};

export function NotFound() {
  const { t } = useI18n();
  // The page is prerendered without the requested URL, so the path is only safe to show after hydration
  const hydrated = useSyncExternalStore(noSubscription, () => true, () => false);
  const requested = usePathname();
  const pathname = (hydrated && requested) || "/";
  // Keep the echoed path short and printable
  const path = pathname.replace(/[^\w\-./~%]/g, "").slice(0, 48) || "/";
  const command = `cd ${path}`;

  const [typed, setTyped] = useState(0);
  const done = typed >= command.length;

  useEffect(() => {
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setInterval(() => {
      if (instant) {
        clearInterval(id);
        setTyped(command.length);
        return;
      }
      setTyped((n) => {
        if (n >= command.length) {
          clearInterval(id);
          return n;
        }
        return n + 1;
      });
    }, TYPE_MS);
    return () => clearInterval(id);
  }, [command.length]);

  const pages = [
    { href: "/", name: "home/" },
    ...portfolio.projects.map((p) => ({ href: `/projects/${p.slug}`, name: `projects/${p.slug}/` })),
    { href: "/cv.pdf", name: "cv.pdf" },
  ];

  return (
    <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-3xl flex-col justify-center px-5 pb-16 pt-28 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">{"// error 404"}</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
        {t("This page doesn't exist")}
      </h1>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-silver">
        {t("The link may be broken, or the page has moved. Here is everything that does exist:")}
      </p>

      <div className="mt-8 overflow-hidden rounded-xl border border-line bg-card">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="h-2.5 w-2.5 rounded-full bg-line" />
          <span className="ml-2 font-mono text-[11px] text-silver">khayal@portfolio: ~</span>
        </div>

        <div className="space-y-1 p-4 font-mono text-[13px] leading-relaxed sm:p-5 sm:text-sm">
          <p className="break-all text-ink">
            <span className="text-accent">$</span> {command.slice(0, typed)}
            {!done && <span className="ml-0.5 inline-block h-4 w-2 translate-y-0.5 animate-blink bg-accent" />}
          </p>

          <div className={`transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`} aria-hidden={!done}>
            <p className="break-all text-silver">
              bash: cd: {path}: {t("No such file or directory")}
            </p>
            <p className="mt-3 text-ink">
              <span className="text-accent">$</span> ls ~
            </p>
            <ul className="mt-1 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {pages.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="focus-ring rounded text-ink underline-offset-4 transition-colors hover:text-accent hover:underline"
                  >
                    {page.name}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-ink">
              <span className="text-accent">$</span>{" "}
              <span className="inline-block h-4 w-2 translate-y-0.5 animate-blink bg-accent" />
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="focus-ring inline-flex items-center gap-2 rounded-md bg-accent px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          <ArrowLeft size={15} />
          {t("Back to home")}
        </Link>
        <Link
          href="/#projects"
          className="focus-ring inline-flex items-center gap-2 rounded-md border border-line px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent"
        >
          {t("See projects")}
          <ArrowUpRight size={15} />
        </Link>
      </div>
    </main>
  );
}
