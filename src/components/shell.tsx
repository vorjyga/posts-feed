"use client";

import {
  Suspense,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Layers, Moon, Sun } from "lucide-react";
import { readList, save } from "../lib/storage";
import { migrateLegacyTheme, toggleTheme } from "../lib/theme";

const Library = createContext<{
  saved: number[];
  toggle: (id: number) => void;
}>({
  saved: [],
  toggle: () => {},
});

export function useLibrary() {
  return useContext(Library);
}

export function Shell({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<number[]>([]);

  useLayoutEffect(migrateLegacyTheme, []);

  useEffect(() => {
    const sync = () => setSaved(readList<number>("pm-saved"));
    sync();
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("storage", sync);
    };
  }, []);

  function toggle(id: number) {
    const next = saved.includes(id)
      ? saved.filter((n) => n !== id)
      : [...saved, id];
    setSaved(next);
    save("pm-saved", next);
  }

  return (
    <Library.Provider value={{ saved, toggle }}>
      <header>
        <nav className="wrap flex items-center">
          <Link className="brand flex items-center" href="/">
            <Image src="/icon.svg" alt="" width={38} height={38} unoptimized />
            Postmark
          </Link>
          <Suspense>
            <Navigation />
          </Suspense>
          <span className="divider" />
          <button
            className="theme"
            aria-label="Toggle color theme"
            onClick={toggleTheme}
          >
            <Moon size={20} />
            <Sun size={20} />
          </button>
        </nav>
      </header>
      <main className="wrap">{children}</main>
    </Library.Provider>
  );
}

export function SaveButton({ id }: { id: number }) {
  const { saved, toggle } = useLibrary();
  const active = saved.includes(id);
  return (
    <button
      className="bookmark"
      aria-label={active ? "Remove from saved" : "Save post"}
      aria-pressed={active}
      onClick={() => toggle(id)}
    >
      <Bookmark size={18} fill={active ? "currentColor" : "none"} />
    </button>
  );
}

function Navigation() {
  const inSaved = useSearchParams().get("view") === "saved";
  return (
    <>
      <Link
        href="/"
        className="nav-link"
        aria-current={!inSaved ? "page" : undefined}
      >
        <Layers size={18} />
        Feed
      </Link>
      <Link
        href="/?view=saved"
        className="nav-link"
        aria-current={inSaved ? "page" : undefined}
      >
        <Bookmark size={18} />
        Saved
      </Link>
    </>
  );
}
