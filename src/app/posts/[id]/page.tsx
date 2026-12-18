import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { Cover, Label, sentence } from "../../../components/post";
import { commentsUrl } from "../../../lib/routes";
import { getPostOrNotFound } from "./get-post";

type Props = PageProps<"/posts/[id]">;

export async function generateMetadata({ params }: Props) {
  const post = await getPostOrNotFound((await params).id);
  return { title: sentence(post.title) };
}

export default async function PostPage({ params }: Props) {
  const post = await getPostOrNotFound((await params).id);

  return (
    <div className="reader">
      <Link className="back" href="/">
        <ArrowLeft size={17} />
        All posts
      </Link>
      <article className="story">
        <Cover id={post.id} />
        <Label id={post.id} />
        <h1>{sentence(post.title)}</h1>
        <p>{post.body}</p>
        <Link className="action" href={commentsUrl(post.id)}>
          <MessageCircle size={18} />
          View comments
        </Link>
      </article>
    </div>
  );
}
