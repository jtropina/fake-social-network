import { POST_SNIPPET_WORD_COUNT } from "../config/constants";
import type { Post } from "../model/post";

export function getPostSnippet(body: Post["body"]): string {
  const words = body.trim().split(/\s+/);
  const snippet = words.slice(0, POST_SNIPPET_WORD_COUNT).join(" ");

  return words.length > POST_SNIPPET_WORD_COUNT ? `${snippet}…` : snippet;
}
