#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/f9a856b239e5abefe0d79c021da220be8c10af7bdb3506f4055a5603d11bca9f/contract';
import endContract from '../../snapshots/f9a856b239e5abefe0d79c021da220be8c10af7bdb3506f4055a5603d11bca9f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'tb_city',
        columns: [
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'tb_event',
        columns: [
          col('cityId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'tb_event',
        index: 'tb_event_cityId_idx_1ab1b247',
        columns: ['cityId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'tb_event',
        foreignKey: {
          name: 'tb_event_cityId_fkey',
          columns: ['cityId'],
          references: { schema: 'public', table: 'tb_city', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
