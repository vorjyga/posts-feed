import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Post } from "../lib/api";
import { postUrl } from "../lib/routes";
import { SaveButton } from "./shell";

export function sentence(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function Cover({ id }: { id: number }) {
  return (
    <div
      className="cover"
      style={{ backgroundImage: `url(/covers/${((id - 1) % 12) + 1}.webp)` }}
    >
      <SaveButton id={id} />
    </div>
  );
}

export function Label({ id }: { id: number }) {
  return <span className="label">Post {String(id).padStart(2, "0")}</span>;
}

export function Card({ post }: { post: Post }) {
  return (
    <article className="card">
      <Cover id={post.id} />
      <div className="card-copy">
        <div className="flex items-center justify-between">
          <Label id={post.id} />
          <ArrowUpRight size={20} className="arrow" aria-hidden="true" />
        </div>
        <h2>
          <Link href={postUrl(post.id)} prefetch={false}>
            {sentence(post.title)}
          </Link>
        </h2>
        <p>{sentence(post.body)}</p>
      </div>
    </article>
  );
}
