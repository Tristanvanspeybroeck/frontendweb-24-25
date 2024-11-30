import type {Config} from 'jest';

const config: Config = {
  coverageProvider: 'v8',
  testMatch: [
    '**/__tests__/**/?(*.)+(spec|test).[jt]s?(x)',
  ],
  preset: 'ts-jest',
};

export default config;
