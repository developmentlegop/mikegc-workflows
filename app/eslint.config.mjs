// Next 16 dropped `next lint`; ESLint flat config with Next's rules.
import next from "eslint-config-next/core-web-vitals";

const config = [
  ...next,
  {
    rules: {
      // The demo keeps profile, brand and first-run state in localStorage and reads it
      // after mount on purpose (reading during render would not match the server HTML).
      "react-hooks/set-state-in-effect": "off",
    },
  },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
];

export default config;
