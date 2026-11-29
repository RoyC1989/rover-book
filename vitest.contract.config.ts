import { defineConfig } from 'vitest/config';

// Contract tests call the live NASA feeds (risk R1 in MODERNIZATION_PLAN.md).
// They are kept out of `npm test` and run on a weekly schedule in CI.
export default defineConfig({
  test: {
    include: ['contract/**/*.contract.test.ts'],
    testTimeout: 30_000,
  },
});
