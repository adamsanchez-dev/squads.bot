/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  moduleFileExtensions: ["ts", "js"],
  moduleNameMapper: {
    "^src/(.*)$": "<rootDir>/src/$1",
    "^models/(.*)$": "<rootDir>/src/models/$1",
    "^events/(.*)$": "<rootDir>/src/events/$1",
  },
  transformIgnorePatterns: ["/node_modules/"],
};
