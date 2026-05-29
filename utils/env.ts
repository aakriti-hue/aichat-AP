import 'dotenv/config';
import type { EnvConfig } from '../config/types';
import staging from '../config/staging.env';
import prod from '../config/prod.env';

type Environment = 'staging' | 'prod';

const ENV = (process.env.TEST_ENV || 'staging') as Environment;

if (!['staging', 'prod'].includes(ENV)) {
  throw new Error(`Invalid TEST_ENV: "${ENV}". Must be staging or prod.`);
}

export const PREFIX = ENV === 'prod' ? 'PROD' : 'STAGING';

const configs: Record<Environment, EnvConfig> = { staging, prod };

const config: EnvConfig = configs[ENV];

export { ENV };
export default config;
