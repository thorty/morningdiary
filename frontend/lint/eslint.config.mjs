import nextVitals from "eslint-config-next/core-web-vitals";

export default [
  ...nextVitals,
  { ignores: ["lint/**", "coverage/**"] },
  { rules: { "react-hooks/set-state-in-effect": "warn" } },
];
