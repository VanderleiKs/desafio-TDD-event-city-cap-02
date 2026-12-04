import { compute } from '@prisma/composer-prisma-cloud';
import nodeBuild from '@prisma/composer/node';
import { dataContract, postgres } from '@prisma/composer-prisma-cloud/orm';
import contractJson from './contract.json' with { type: 'json' };

const contract = dataContract(contractJson);

export default compute({
  name: 'api',
  deps: {
    db: postgres(contract),
  },
  build: nodeBuild({
    module: import.meta.url,
    entry: './server.mjs',
    dependencies: 'external',
  }),
});
