module.exports = {
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  testMatch: [
    '**/tests/unit/**/*.test.js',
    '**/tests/*.integration.test.js',
  ],
  testEnvironment: 'node',
  clearMocks: true,
};
