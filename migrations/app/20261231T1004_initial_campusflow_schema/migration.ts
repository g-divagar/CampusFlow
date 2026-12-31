#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/96864dc892b47729c59003d8fcd613beaf0f83aa48363cc54e1b2351582ad203/contract';
import endContract from '../../snapshots/96864dc892b47729c59003d8fcd613beaf0f83aa48363cc54e1b2351582ad203/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  foreignKey,
  lit,
  sql,
  unique,
} from '@prisma/orm-sqlite/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        table: 'Event',
        columns: [
          col('capacity', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('category', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('date', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('description', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('organizerId', 'INTEGER', {
            notNull: true,
            codecRef: { codecId: 'sqlite/integer@1' },
          }),
          col('status', 'TEXT', {
            notNull: true,
            default: lit('DRAFT'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('title', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('updatedAt', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
          col('venue', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
        ],
        constraints: [foreignKey(['organizerId'], 'User', ['id'])],
      }),
      this.createTable({
        table: 'Registration',
        columns: [
          col('eventId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('registeredAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('status', 'TEXT', {
            notNull: true,
            default: lit('REGISTERED'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('studentId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
        ],
        constraints: [
          unique(['studentId', 'eventId']),
          foreignKey(['eventId'], 'Event', ['id']),
          foreignKey(['studentId'], 'User', ['id']),
        ],
      }),
      this.createTable({
        table: 'SavedEvent',
        columns: [
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('eventId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('studentId', 'INTEGER', { notNull: true, codecRef: { codecId: 'sqlite/integer@1' } }),
        ],
        constraints: [
          unique(['studentId', 'eventId']),
          foreignKey(['eventId'], 'Event', ['id']),
          foreignKey(['studentId'], 'User', ['id']),
        ],
      }),
      this.createTable({
        table: 'User',
        columns: [
          col('createdAt', 'TEXT', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'sqlite/datetime@1' },
          }),
          col('email', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('id', 'INTEGER PRIMARY KEY AUTOINCREMENT'),
          col('name', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('password', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/text@1' } }),
          col('role', 'TEXT', {
            notNull: true,
            default: lit('STUDENT'),
            codecRef: { codecId: 'sqlite/text@1' },
          }),
          col('updatedAt', 'TEXT', { notNull: true, codecRef: { codecId: 'sqlite/datetime@1' } }),
        ],
        constraints: [unique(['email'])],
      }),
      this.createIndex({
        table: 'Event',
        index: 'Event_organizerId_idx_17a44ca9',
        columns: ['organizerId'],
      }),
      this.createIndex({
        table: 'Registration',
        index: 'Registration_eventId_idx_6a266d47',
        columns: ['eventId'],
      }),
      this.createIndex({
        table: 'Registration',
        index: 'Registration_studentId_idx_bf255322',
        columns: ['studentId'],
      }),
      this.createIndex({
        table: 'SavedEvent',
        index: 'SavedEvent_eventId_idx_6a266d47',
        columns: ['eventId'],
      }),
      this.createIndex({
        table: 'SavedEvent',
        index: 'SavedEvent_studentId_idx_bf255322',
        columns: ['studentId'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
