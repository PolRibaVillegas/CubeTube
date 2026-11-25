/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testEnvironment: 'jest-environment-jsdom',
  testPathIgnorePatterns: ['/node_modules/', '/e2e/'],
  collectCoverage: true,
  coverageReporters: ['json', 'html'],
  coverageThreshold: {
    './src/App.tsx': {
      branches: 80,
      functions: 100,
      lines: 100,
      statements: 100,
    },
    './src/components/VideoDetail/VideoDetail.tsx': {
      functions: 75,
    },
    global: {
      branches: 50,
      functions: 60,
      lines: 65,
      statements: 64,
    },
  },
};
