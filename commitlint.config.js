export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", 100],
    "scope-empty": [2, "never"],
    "scope-case": [0],
    "body-empty": [2, "never"],
    "body-max-line-length": [2, "always", 200],
  },
};
