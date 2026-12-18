import { notFound } from "next/navigation";
import { cache } from "react";
import { getPost } from "../../../lib/api";

// Direct requests can match [id] even when they miss the numeric redirect.
export const getPostOrNotFound = cache(async (rawId: string) => {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1 || String(id) !== rawId) notFound();

  const post = await getPost(id);
  if (!post) notFound();
  return post;
});
