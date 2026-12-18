"use client";

export default function ErrorPage() {
  return (
    <div className="notice">
      <h1>
        Couldn’t load this page<span>.</span>
      </h1>
      <button className="action" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  );
}
