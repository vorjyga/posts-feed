import Link from "next/link";

export default function NotFound() {
  return (
    <div className="notice">
      <h1>
        Post not found<span>.</span>
      </h1>
      <Link href="/" className="action">
        Back to feed
      </Link>
    </div>
  );
}
