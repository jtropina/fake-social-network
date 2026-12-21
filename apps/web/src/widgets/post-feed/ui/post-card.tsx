"use client";

import { useTranslations } from "next-intl";
import { Link as AriaLink } from "react-aria-components";
import { getPostSnippet, type Post } from "@/entities/post";
import { ROUTES } from "@/shared/config";
import { cn } from "@/shared/lib/style";
import { type PublicUser, UserBadge } from "@/entities/user";

type PostCardProps = {
  post: Post;
  author: PublicUser;
  mode: "snippet" | "full";
  headingLevel?: 2 | 3;
};

/**
 * @param mode - snippet: the first words of the text; full: the whole text
 * @param headingLevel - 3 when the card sits under a feed heading
 */
export function PostCard({
  post,
  author,
  mode,
  headingLevel = 2,
}: PostCardProps) {
  const t = useTranslations("PostFeed");
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const isSnippet = mode === "snippet";

  return (
    <article
      aria-label={t("postCardLabel", {
        authorName: author.name,
        title: post.title,
      })}
      className="relative grid grid-cols-[12.5rem_minmax(0,1fr)] items-start gap-24 rounded-card border border-border-light bg-background-secondary px-card-inline py-card-block hover:border-accent motion-safe:transition-[border-color,scale] motion-safe:duration-150 motion-safe:hover:scale-[1.015] @max-xl:flex @max-xl:flex-col @max-xl:items-stretch @max-xl:gap-12"
    >
      <div>
        <Heading className="text-heading-secondary text-pretty">
          <AriaLink
            href={ROUTES.posts.details(post.id)}
            className="outline-none after:absolute after:inset-0 after:rounded-card data-focus-visible:after:outline-2 data-focus-visible:after:outline-offset-2 data-focus-visible:after:outline-accent"
          >
            {post.title}
          </AriaLink>
        </Heading>
        <p
          className={cn(
            "mt-4 max-w-[72ch] text-text-secondary",
            isSnippet
              ? "line-clamp-2 @max-xl:line-clamp-3"
              : "whitespace-pre-line",
          )}
        >
          {isSnippet ? getPostSnippet(post.body) : post.body}
        </p>
      </div>
      {/* After the title in the DOM (focus order), first on screen */}
      <UserBadge
        type="user"
        userId={author.id}
        name={author.name}
        className="relative z-10 order-first"
      />
    </article>
  );
}
