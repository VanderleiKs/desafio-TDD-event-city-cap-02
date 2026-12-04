import { appRoot } from '@prisma/composer';
import { dataContract, postgres } from '@prisma/composer-prisma-cloud/orm';
import contractJson from './contract.json' with { type: 'json' };
import api from './service.mjs';

export default appRoot('city', ({ provision }) => {
  const contract = dataContract(contractJson);
  const db = provision(postgres({ name: 'db', contract, config: 'prisma.config.ts' }));
  provision(api, { deps: { db } });
});
