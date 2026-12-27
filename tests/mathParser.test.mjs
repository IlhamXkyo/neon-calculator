import test from 'node:test';
import assert from 'node:assert/strict';
import parser from '../js/mathParser.js';

const { evaluateExpression } = parser;

test('evaluateExpression handles arithmetic precedence and parentheses', () => {
  assert.equal(evaluateExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateExpression('(2 + 3) * 4'), 20);
  assert.equal(evaluateExpression('2 ^ 3 ^ 2'), 512);
  assert.equal(evaluateExpression('-5 + 12 / 4'), -2);
  assert.equal(evaluateExpression('10 % 3'), 1);
  assert.equal(evaluateExpression('3×(4÷2)'), 6);
});

test('evaluateExpression rejects arbitrary code and malformed input', () => {
  assert.throws(() => evaluateExpression('process.exit(1)'));
  assert.throws(() => evaluateExpression('alert(1)'));
  assert.throws(() => evaluateExpression('1.2.3 + 4'));
  assert.throws(() => evaluateExpression('5 / 0'));
  assert.throws(() => evaluateExpression('5 % 0'));
  assert.throws(() => evaluateExpression('(2 + 3'));
  assert.throws(() => evaluateExpression(''));
});
