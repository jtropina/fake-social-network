import type { ComponentProps } from "react";
import { currentUser } from "@/entities/user";
import type { CommentList } from "@/widgets/comment-list";

// Every post page shows these comments until the API is wired
export const MOCK_COMMENTS = [
  {
    comment: {
      id: 51,
      name: "molestias et odio ut commodi omnis ex",
      body: "laudantium omnis quo et\nrepellendus ullam sunt fugiat\nitaque accusamus aut iste sit",
    },
    author: { type: "guest", email: "Laurie@lincoln.us" },
  },
  {
    comment: {
      id: 52,
      name: "esse autem dolorum",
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
      id: 53,
      name: "maiores alias necessitatibus aut non",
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
      id: 54,
      name: "culpa eius tempora sit consequatur neque iure deserunt",
      body: "et ipsa rem ullam cum pariatur similique quia\ncum ipsam est sed aut inventore\nprovident sequi commodi enim inventore assumenda aut aut",
    },
    author: { type: "guest", email: "Kenton_Vandervort@friedrich.com" },
  },
] as const satisfies ComponentProps<typeof CommentList>["comments"];
