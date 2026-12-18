import { getAll, getPage } from "../lib/api";
import { Feed } from "../components/feed";

export default async function Home({ searchParams }: PageProps<"/">) {
  const savedOnly = (await searchParams).view === "saved";
  const initial = savedOnly
    ? { posts: await getAll(), more: false }
    : await getPage(0);
  return (
    <Feed key={String(savedOnly)} initial={initial} savedOnly={savedOnly} />
  );
}
