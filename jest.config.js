module.exports = {
  roots: ['<rootDir>/src/test/unit'],
  testRegex: '(/src/test/.*|\\.(test|spec))\\.(ts|js)$',
  moduleFileExtensions: ['ts', 'js', 'json'],
  testEnvironment: 'node',
  transform: {
    '^.+\\.ts?$': ['ts-jest', {
      isolatedModules: true,
      diagnostics: {
        ignoreCodes: [6133],
      },
    }],
  },
  coveragePathIgnorePatterns: ['/node_modules/', '/sdk/api-sdk/', '<rootDir>/sdk/api-sdk/'],
  collectCoverageFrom: ['src/main/**/*.{ts,js}', '!src/main/**/*.d.ts', '!sdk/**'],
};
