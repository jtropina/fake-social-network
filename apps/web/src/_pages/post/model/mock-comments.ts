import type { ComponentProps } from "react";
import { currentUser } from "@/entities/user";
import type { CommentList } from "@/widgets/comment-list";
import { MOCK_POST } from "./mock-post";

// Every post page shows these comments until the API is wired
export const MOCK_COMMENTS = [
  {
    comment: {
      postId: MOCK_POST.id,
      id: 51,
      email: "Laurie@lincoln.us",
      title: "molestias et odio ut commodi omnis ex",
      body: "laudantium omnis quo et\nrepellendus ullam sunt fugiat\nitaque accusamus aut iste sit",
    },
    author: { type: "guest", email: "Laurie@lincoln.us" },
  },
  {
    comment: {
      postId: MOCK_POST.id,
      id: 52,
      email: "Nathan@yesenia.net",
      title: "esse autem dolorum",
      body: "et facilis ut ut quia\ndolorem consequuntur repellendus quia\nsunt aut eius qui error",
    },
    author: {
      type: "user",
      userId: 3,
      name: "Clementine Bauch",
      email: "Nathan@yesenia.net",
    },
  },
  {
    comment: {
      postId: MOCK_POST.id,
      id: 53,
      email: currentUser.email,
      title: "maiores alias necessitatibus aut non",
      body: "a at tempore\nmolestiae odit qui dolores molestias dolorem et\nlaboriosam repudiandae in quo",
    },
    author: {
      type: "user",
      userId: currentUser.id,
      name: currentUser.name,
      email: currentUser.email,
    },
  },
  {
    comment: {
      postId: MOCK_POST.id,
      id: 54,
      email: "Kenton_Vandervort@friedrich.com",
      title: "culpa eius tempora sit consequatur neque iure deserunt",
      body: "et ipsa rem ullam cum pariatur similique quia\ncum ipsam est sed aut inventore\nprovident sequi commodi enim inventore assumenda aut aut",
    },
    author: { type: "guest", email: "Kenton_Vandervort@friedrich.com" },
  },
] as const satisfies ComponentProps<typeof CommentList>["comments"];
