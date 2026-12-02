/** 6ª bateria (CT06): o resumo de uma corrida vinda do servidor mantém a marca de simulação. */
import { describe, expect, it } from '@jest/globals';

import type { ActivitySummary } from '@/services/api/activities-repo';

import { recordFromServer } from '../use-run-record';

const base: ActivitySummary = { id: 'a1', status: 'valid', mission: 'livre', startedAt: 1, endedAt: 2, meters: 500, movingSeconds: 150, avgPace: 300, rpTotal: 10, xp: 5, flags: [], result: null };

describe('recordFromServer', () => {
  it('simulada no servidor → simulada no resumo; sem a marca → não simulada', () => {
    expect(recordFromServer({ ...base, simulated: true }, []).simulated).toBe(true);
    expect(recordFromServer({ ...base, simulated: false }, []).simulated).toBe(false);
    expect(recordFromServer(base, []).simulated).toBe(false);
  });
});
