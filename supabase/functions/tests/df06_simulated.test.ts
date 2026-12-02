// DF06 (testes externos): a marca de corrida do modo Simulação chega ao servidor pelo ingest-points.
import assert from 'node:assert/strict';
import { base64ToBytes, canonicalBatch, hmacSha256Hex, verifyBatchSignature } from '../_shared/hmac.ts';
import { HttpError } from '../_shared/http.ts';
import { parseIngestBody } from '../_shared/validate.ts';
import { VECTOR } from './fixtures.ts';

const NOW = 1760000100000;
const body = (over: Record<string, unknown> = {}) => ({ ...structuredClone(VECTOR.body), signature: VECTOR.signature, ...over });

Deno.test('DF06: simulated true liga a marca; ausente, null ou false não liga', () => {
  assert.equal(parseIngestBody(body({ simulated: true }), NOW).simulated, true);
  assert.equal(parseIngestBody(body(), NOW).simulated, false);
  assert.equal(parseIngestBody(body({ simulated: null }), NOW).simulated, false);
  assert.equal(parseIngestBody(body({ simulated: false }), NOW).simulated, false);
});

Deno.test('DF06: simulated que não é booleano é recusado', () => {
  for (const v of ['sim', 1, {}]) {
    try {
      parseIngestBody(body({ simulated: v }), NOW);
      assert.fail('deveria ter recusado');
    } catch (e) {
      assert.ok(e instanceof HttpError);
      assert.equal(e.status, 400);
    }
  }
});

// 6ª bateria (grupo Valora): a marca entra na assinatura; quem tira o campo de um lote assinado com ela é recusado.

Deno.test('DF06: lote sem a marca mantém a assinatura de antes (app antigo)', async () => {
  const b = parseIngestBody(body(), NOW);
  assert.equal(await verifyBatchSignature(VECTOR.secret, b, VECTOR.signature), true);
});

Deno.test('DF06: tirar a marca de um lote assinado com ela invalida a assinatura', async () => {
  const marked = { ...parseIngestBody(body(), NOW), simulated: true };
  const sig = await hmacSha256Hex(base64ToBytes(VECTOR.secret), canonicalBatch(marked));
  assert.equal(await verifyBatchSignature(VECTOR.secret, marked, sig), true);
  assert.equal(await verifyBatchSignature(VECTOR.secret, { ...marked, simulated: false }, sig), false);
});
