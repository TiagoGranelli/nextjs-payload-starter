export default {
  '*.{ts,tsx}': ['eslint --fix', 'prettier --write', () => 'tsc --noEmit -p tsconfig.check.json'],
  '*.{css,json,md,mdx}': ['prettier --write'],
}
