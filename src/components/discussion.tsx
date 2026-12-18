"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import { Send } from "lucide-react";
import { sendComment, type Reply } from "../lib/api";
import { readList, save } from "../lib/storage";
import { sentence } from "./post";

type LocalReply = Reply & { key: string };

export function Discussion({ id, replies }: { id: number; replies: Reply[] }) {
  const storageKey = `pm-comments-${id}`;
  const [local, setLocal] = useState<LocalReply[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    function restore() {
      setLocal(readList<LocalReply>(storageKey));
    }
    restore();
    window.addEventListener("storage", restore);
    return () => window.removeEventListener("storage", restore);
  }, [storageKey]);

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const draft = {
      name: field("name"),
      email: field("email"),
      body: field("body"),
    };
    if (!draft.name || !draft.body || !draft.email) {
      setMessage("Fill in all fields before posting.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      const reply = await sendComment(id, draft);
      // JSONPlaceholder can return the same id for every submission.
      const next = [{ ...reply, key: Date.now().toString() }, ...local];
      setLocal(next);
      setMessage(
        save(storageKey, next)
          ? "Comment posted."
          : "Posted, but browser storage is unavailable.",
      );
      form.reset();
    } catch {
      setMessage("Couldn’t post your comment. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={submit}>
        <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
          <label>
            Name
            <input name="name" autoComplete="name" required maxLength={80} />
          </label>
          <label>
            Email
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
          <label className="sm:col-span-2">
            Comment
            <textarea
              name="body"
              required
              maxLength={2000}
              rows={3}
              placeholder="Join the discussion…"
            />
          </label>
        </fieldset>
        <div className="flex flex-wrap items-center gap-4 mt-4">
          <button className="action" disabled={pending}>
            <Send size={16} />
            {pending ? "Sending…" : "Post comment"}
          </button>
          <span role="status">{message}</span>
        </div>
        <p className="hint">
          Demo using JSONPlaceholder. Use a sample email. New comments are saved
          only in this browser.
        </p>
      </form>
      <ul aria-label="Comments">
        {[...local, ...replies].map((reply) => (
          <li key={"key" in reply ? String(reply.key) : reply.id}>
            <span className="avatar">{reply.name[0]?.toUpperCase()}</span>
            <div>
              <h2>{sentence(reply.name)}</h2>
              <small>{reply.email}</small>
              <p>{reply.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
