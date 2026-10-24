import { describe, it, expect, beforeEach } from 'vitest';
import path from 'path';
import os from 'os';
import supertest from 'supertest';

const tmpFile = path.join(os.tmpdir(), `db-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
process.env.DB_FILE = tmpFile;
process.env.NODE_ENV = 'test';

const { app } = await import('../src/index');
const { db } = await import('../src/db');

describe('DELETE /api/activities/day/:dayOfWeek', () => {
  beforeEach(() => {
    db.save({ activities: [], completions: [] });
  });

  it('returns 400 for invalid dayOfWeek', async () => {
    const res = await supertest(app).delete('/api/activities/day/7');
    expect(res.status).toBe(400);
    const res2 = await supertest(app).delete('/api/activities/day/-1');
    expect(res2.status).toBe(400);
    const res3 = await supertest(app).delete('/api/activities/day/abc');
    expect(res3.status).toBe(400);
  });

  it('returns 204 when there are no activities for the day', async () => {
    const res = await supertest(app).delete('/api/activities/day/1');
    expect(res.status).toBe(204);
  });

  it('deletes all activities for the given day and removes related completions', async () => {
    const mon1 = await supertest(app).post('/api/activities').send({ title: 'Gym', dayOfWeek: 1 });
    const mon2 = await supertest(app).post('/api/activities').send({ title: 'Read', dayOfWeek: 1 });
    const tue = await supertest(app).post('/api/activities').send({ title: 'Call', dayOfWeek: 2 });
    const weekStart = '2026-10-19';
    await supertest(app).post('/api/completions/toggle').send({ activityId: mon1.body.id, weekStartDate: weekStart });
    await supertest(app).post('/api/completions/toggle').send({ activityId: mon2.body.id, weekStartDate: weekStart });
    await supertest(app).post('/api/completions/toggle').send({ activityId: tue.body.id, weekStartDate: weekStart });

    const allBefore = await supertest(app).get('/api/all');
    expect(allBefore.body.activities.length).toBe(3);
    expect(allBefore.body.completions.length).toBe(3);

    const del = await supertest(app).delete('/api/activities/day/1');
    expect(del.status).toBe(204);

    const allAfter = await supertest(app).get('/api/all');
    expect(allAfter.body.activities.length).toBe(1);
    expect(allAfter.body.activities[0].id).toBe(tue.body.id);
    expect(allAfter.body.completions.length).toBe(1);
    expect(allAfter.body.completions[0].activityId).toBe(tue.body.id);
  });

  it('works for sunday (dayOfWeek 0)', async () => {
    const sun = await supertest(app).post('/api/activities').send({ title: 'Church', dayOfWeek: 0 });
    const weekStart = '2026-10-18';
    await supertest(app).post('/api/completions/toggle').send({ activityId: sun.body.id, weekStartDate: weekStart });

    const del = await supertest(app).delete('/api/activities/day/0');
    expect(del.status).toBe(204);

    const allAfter = await supertest(app).get('/api/all');
    expect(allAfter.body.activities.length).toBe(0);
    expect(allAfter.body.completions.length).toBe(0);
  });
});
