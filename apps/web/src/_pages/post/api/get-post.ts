import "server-only";

import { cache } from "react";
import { fetchPost } from "@/shared/api/index.server";

/** One request for all components of the same render that need the post */
export const getPost = cache(fetchPost);
