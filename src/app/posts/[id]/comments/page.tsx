import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Discussion } from "../../../../components/discussion";
import { sentence } from "../../../../components/post";
import { getComments } from "../../../../lib/api";
import { postUrl } from "../../../../lib/routes";
import { getPostOrNotFound } from "../get-post";

type Props = PageProps<"/posts/[id]/comments">;

export async function generateMetadata({ params }: Props) {
  const post = await getPostOrNotFound((await params).id);
  return { title: `Comments · ${sentence(post.title)}` };
}

export default async function CommentsPage({ params }: Props) {
  const post = await getPostOrNotFound((await params).id);
  const replies = await getComments(post.id);
  const href = postUrl(post.id);

  return (
    <div className="reader">
      <Link className="back" href={href}>
        <ArrowLeft size={17} />
        Back to post
      </Link>
      <h1>
        Comments<span>.</span>
      </h1>
      <Link className="subject" href={href}>
        {sentence(post.title)}
      </Link>
      <Discussion key={post.id} id={post.id} replies={replies} />
    </div>
  );
}
