export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "header-max-length": [2, "always", 50],
    "scope-empty": [2, "never"],
    "scope-case": [0],
    "body-empty": [2, "never"],
  },
};
