export type Post = { id: number; userId: number; title: string; body: string };
export type Reply = { id: number; name: string; email: string; body: string };
export type Draft = Omit<Reply, "id">;

const base = "https://jsonplaceholder.typicode.com/posts";
export const pageSize = 12;

async function request(path: string, init?: RequestInit) {
  const response = await fetch(base + path, {
    signal: AbortSignal.timeout(12000),
    ...init,
  });
  if (!response.ok) throw new Error(`JSONPlaceholder: ${response.status}`);
  return response;
}

export async function getPage(offset: number) {
  const response = await request(`?_start=${offset}&_limit=${pageSize}`);
  const posts: Post[] = await response.json();
  const total = Number(response.headers.get("x-total-count"));
  return {
    posts,
    more: total ? offset + posts.length < total : posts.length === pageSize,
  };
}

export async function getAll(): Promise<Post[]> {
  return (await request("")).json();
}

export async function getPost(id: number): Promise<Post | null> {
  const response = await fetch(`${base}/${id}`, {
    signal: AbortSignal.timeout(12000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`JSONPlaceholder: ${response.status}`);
  return response.json();
}

export async function getComments(id: number): Promise<Reply[]> {
  return (await request(`/${id}/comments`)).json();
}

export async function sendComment(
  postId: number,
  draft: Draft,
): Promise<Reply> {
  const response = await request(`/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...draft, postId }),
  });
  return response.json();
}
