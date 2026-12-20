/** Imitated sending of a comment (POST-5): delay before the answer */
export const MOCK_SEND_COMMENT_DELAY_MS = 1200;

/**
 * Imitated sending of a comment (POST-5): a title with this whole word fails
 * - Any case: "Fail", "FAIL"
 * - Not inside another word: "failure" is sent
 */
export const MOCK_SEND_COMMENT_FAILURE_WORD = "fail";
