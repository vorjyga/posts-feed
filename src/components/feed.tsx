"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, LayoutGrid, List, Search, X } from "lucide-react";
import { getAll, getPage, pageSize, type Post } from "../lib/api";
import { Card } from "./post";
import { useLibrary } from "./shell";

type Batch = Awaited<ReturnType<typeof getPage>>;

export function Feed({
  initial,
  savedOnly,
}: {
  initial: Batch;
  savedOnly: boolean;
}) {
  const { saved } = useLibrary();
  const [page, setPage] = useState(initial);
  const [catalog, setCatalog] = useState<Post[] | null>(
    savedOnly ? initial.posts : null,
  );
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [list, setList] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (
        event.key === "/" &&
        document.activeElement !== input.current &&
        !event.metaKey &&
        !event.ctrlKey
      ) {
        event.preventDefault();
        input.current?.focus();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  const term = query.trim().toLowerCase();
  const filtered = savedOnly || !!term;
  const results = filtered
    ? (catalog ?? []).filter(
        (post) =>
          (!savedOnly || saved.includes(post.id)) &&
          (post.title + " " + post.body).toLowerCase().includes(term),
      )
    : page.posts;
  const posts = filtered ? results.slice(0, limit) : results;
  const more = filtered ? results.length > limit : page.more;

  async function load(search: boolean) {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      if (search) {
        setCatalog(await getAll());
      } else {
        const next = await getPage(page.posts.length);
        setPage({ posts: [...page.posts, ...next.posts], more: next.more });
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  function change(value: string) {
    setQuery(value);
    setLimit(pageSize);
    setError(false);
    if (value.trim() && !catalog) void load(true);
  }

  return (
    <>
      <div className="toolbar">
        <h1>
          {savedOnly ? "Saved posts" : "Latest posts"}
          <span>.</span>
        </h1>
        <div className="controls flex gap-3">
          <div className="search">
            <Search size={18} />
            <input
              ref={input}
              type="text"
              aria-label="Search posts"
              placeholder="Search posts..."
              value={query}
              disabled={loading && !filtered}
              onChange={(e) => change(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") change("");
              }}
            />
            {query ? (
              <button aria-label="Clear search" onClick={() => change("")}>
                <X size={17} />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <div className="switch">
            <button
              aria-label="Grid view"
              aria-pressed={!list}
              onClick={() => setList(false)}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              aria-label="List view"
              aria-pressed={list}
              onClick={() => setList(true)}
            >
              <List size={20} />
            </button>
          </div>
        </div>
      </div>
      <section
        className={list ? "posts rows" : "posts"}
        aria-label="Posts"
        aria-busy={loading}
      >
        {posts.map((post) => (
          <Card post={post} key={post.id} />
        ))}
      </section>
      <div className="more" aria-live="polite">
        <span className="sr-only">{posts.length} posts displayed</span>
        {error ? (
          <p>
            Couldn’t load posts.{" "}
            <button className="back" onClick={() => load(!!term)}>
              Retry
            </button>
          </p>
        ) : loading ? (
          "Loading…"
        ) : more ? (
          <button
            className="action"
            onClick={() =>
              filtered ? setLimit(limit + pageSize) : load(false)
            }
          >
            Show More <ArrowDown size={17} />
          </button>
        ) : (
          !posts.length &&
          (term
            ? "No posts match your search."
            : "Bookmark a post to save it here.")
        )}
      </div>
    </>
  );
}
