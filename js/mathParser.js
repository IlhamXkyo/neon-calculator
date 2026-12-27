(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SafeMathParser = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function tokenize(expr) {
    const tokens = [];
    const input = String(expr || '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    let i = 0;

    while (i < input.length) {
      const ch = input[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        let dots = 0;
        while (i < input.length && /[0-9.]/.test(input[i])) {
          if (input[i] === '.') dots++;
          if (dots > 1) throw new Error('Invalid number format');
          numStr += input[i++];
        }
        if (numStr === '.') throw new Error('Invalid decimal number');
        const value = Number(numStr);
        if (!Number.isFinite(value)) throw new Error('Number out of range');
        tokens.push({ type: 'number', value });
        continue;
      }

      if ('+-*/%^()'.includes(ch)) {
        tokens.push({ type: ch === '(' || ch === ')' ? 'paren' : 'op', value: ch });
        i++;
        continue;
      }

      throw new Error(`Unsupported character: ${ch}`);
    }
    return tokens;
  }

  function evaluateExpression(expr) {
    const tokens = tokenize(expr);
    if (tokens.length === 0) throw new Error('Empty expression');
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseAddSub() {
      let left = parseMulDiv();
      while (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseMulDiv();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseMulDiv() {
      let left = parsePower();
      while (peek() && peek().type === 'op' && (peek().value === '*' || peek().value === '/' || peek().value === '%')) {
        const op = consume().value;
        const right = parsePower();
        if (op === '*') left *= right;
        else if (op === '/') {
          if (right === 0) throw new Error('Division by zero');
          left /= right;
        } else {
          if (right === 0) throw new Error('Modulo by zero');
          left %= right;
        }
      }
      return left;
    }

    function parsePower() {
      const base = parseUnary();
      if (peek() && peek().type === 'op' && peek().value === '^') {
        consume();
        const exp = parsePower();
        return Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary() {
      if (peek() && peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');
      if (tok.type === 'number') {
        consume();
        return tok.value;
      }
      if (tok.type === 'paren' && tok.value === '(') {
        consume();
        const inner = parseAddSub();
        if (!peek() || peek().type !== 'paren' || peek().value !== ')') {
          throw new Error('Missing closing parenthesis');
        }
        consume();
        return inner;
      }
      throw new Error('Invalid syntax');
    }

    const result = parseAddSub();
    if (pos !== tokens.length) throw new Error('Unexpected trailing tokens');
    if (!Number.isFinite(result)) throw new Error('Result is not finite');
    return result;
  }

  return { tokenize, evaluateExpression };
});
