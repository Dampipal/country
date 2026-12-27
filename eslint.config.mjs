import js from "@eslint/js";
import hooks from "eslint-plugin-react-hooks";
import globals from "globals";
import ts from "typescript-eslint";

export default ts.config(
  { ignores: ["dist", "src/data", "demo/dist"] },
  js.configs.recommended,
  ...ts.configs.strict,
  { files: ["**/*.tsx", "src/hooks/*.ts"], plugins: { "react-hooks": hooks }, rules: hooks.configs.recommended.rules },
  { files: ["scripts/**"], languageOptions: { globals: globals.node } },
);
