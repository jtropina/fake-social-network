/** Shortest comment title and text, after trimming spaces */
export const COMMENT_TEXT_MIN_LENGTH = 2;

/**
 * A title with this whole word isn't sent: it reproduces a sending error on demand
 * - Any case: "Fail", "FAIL".
 * - Not inside another word: "failure" is sent.
 */
export const SEND_FAILURE_WORD = "fail";
