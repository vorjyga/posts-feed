export const postUrl = (id: number) => `/post-${id}`;
export const commentsUrl = (id: number) => `${postUrl(id)}-comments`;
