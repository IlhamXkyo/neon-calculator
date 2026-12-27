const HISTORY_STORAGE_KEY = 'neon_calculator_history';
const display = document.getElementById('result');
const historyEl = document.getElementById('history');
const historyList = document.getElementById('historyList');
const memoryIndicator = document.getElementById('memoryIndicator');

let currentInput = '';
let pendingOp = null; // { type: 'powY' | 'mod', left: number }
let memory = 0;
let calculationHistory = loadHistory();

function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.slice(0, 20).map(String) : [];
    } catch {
        return [];
    }
}

function saveHistory() {
    try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(calculationHistory.slice(0, 20)));
    } catch {
        // Ignore storage errors in restricted browsing modes
    }
}

function addButtonAnimation(button) {
    if (!button || !button.classList || !button.classList.contains('btn')) return;
    button.classList.add('btn-clicked');
    setTimeout(() => button.classList.remove('btn-clicked'), 200);
}

function getLastNumberSegment(input) {
    const parts = input.split(/[+\-*/%^()]/);
    return parts[parts.length - 1] || '';
}

function appendNumber(num, sourceBtn) {
    addButtonAnimation(sourceBtn || null);
    if (num === 'pi') {
        currentInput += Math.PI.toString();
    } else if (num === 'e') {
        currentInput += Math.E.toString();
    } else if (num === '.') {
        const lastSegment = getLastNumberSegment(currentInput);
        if (lastSegment.includes('.')) return;
        currentInput += lastSegment === '' ? '0.' : '.';
    } else {
        currentInput += num;
    }
    updateDisplay();
}

function isOperator(char) {
    return ['+', '-', '*', '/', '^', '%'].includes(char);
}

function appendOperator(op, sourceBtn) {
    addButtonAnimation(sourceBtn || null);
    if (op === '(' || op === ')') {
        currentInput += op;
    } else if (currentInput && !isOperator(currentInput.slice(-1))) {
        currentInput += op;
    } else if (!currentInput && op === '-') {
        currentInput = '-';
    }
    updateDisplay();
}

function getAngleMode() {
    const checked = document.querySelector('input[name="mode"]:checked');
    return checked ? checked.value : 'deg';
}

function trigonometricFunction(func, num) {
    let angle = num;
    const mode = getAngleMode();
    if (mode === 'deg') angle = num * (Math.PI / 180);
    else if (mode === 'grad') angle = num * (Math.PI / 200);

    if (func === 'sin') return Math.sin(angle);
    if (func === 'cos') return Math.cos(angle);
    return Math.tan(angle);
}

function inverseTrigonometricFunction(func, num) {
    let result;
    if (func === 'asin') result = Math.asin(num);
    else if (func === 'acos') result = Math.acos(num);
    else result = Math.atan(num);

    const mode = getAngleMode();
    if (mode === 'deg') result *= 180 / Math.PI;
    else if (mode === 'grad') result *= 200 / Math.PI;
    return result;
}

function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) return NaN;
    if (n > 170) return Infinity;
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
}

function calculateFunction(func, sourceBtn) {
    addButtonAnimation(sourceBtn || null);
    if (!currentInput) return;

    if (func === 'powY' || func === 'mod') {
        const base = Number(currentInput);
        if (!Number.isFinite(base)) {
            showError('Hasil tidak valid');
            return;
        }
        pendingOp = { type: func, left: base };
        const symbol = func === 'powY' ? '^' : '%';
        historyEl.textContent = `${base} ${symbol} `;
        currentInput = '';
        updateDisplay();
        return;
    }

    const num = Number(currentInput);
    if (!Number.isFinite(num)) {
        showError('Hasil tidak valid');
        return;
    }

    let result;
    switch (func) {
        case 'sin':
        case 'cos':
        case 'tan':
            result = trigonometricFunction(func, num);
            break;
        case 'asin':
        case 'acos':
        case 'atan':
            result = inverseTrigonometricFunction(func, num);
            break;
        case 'log':
            result = Math.log10(num);
            break;
        case 'ln':
            result = Math.log(num);
            break;
        case 'sqrt':
            result = Math.sqrt(num);
            break;
        case 'pow2':
            result = Math.pow(num, 2);
            break;
        case 'pow3':
            result = Math.pow(num, 3);
            break;
        case 'factorial':
            result = factorial(num);
            break;
        case 'abs':
            result = Math.abs(num);
            break;
        case 'reciprocal':
            result = 1 / num;
            break;
    }

    if (result === undefined || Number.isNaN(result) || !Number.isFinite(result)) {
        showError('Hasil tidak valid');
        return;
    }
    const label = `${func}(${num}) = ${result}`;
    historyEl.textContent = label;
    addToHistory(label);
    currentInput = result.toString();
    updateDisplay();
}

function toggleSign() {
    if (!currentInput) return;
    const match = currentInput.match(/^(.*?)(-?\d*\.?\d+)$/);
    if (!match) return;
    const prefix = match[1];
    const numStr = match[2];
    currentInput = numStr.startsWith('-')
        ? `${prefix}${numStr.slice(1)}`
        : `${prefix}-${numStr}`;
    updateDisplay();
}

function deleteLast() {
    currentInput = currentInput.slice(0, -1);
    updateDisplay();
}

function clearAll() {
    currentInput = '';
    pendingOp = null;
    historyEl.textContent = '';
    updateDisplay();
}

function updateDisplay() {
    display.value = currentInput || '0';
    display.style.fontSize = currentInput.length > 10 ? '32px' : '42px';
}

function showError(message) {
    display.value = message || 'Error';
    display.style.color = '#ef4444';
    setTimeout(() => {
        display.value = currentInput || '0';
        display.style.color = '#fff';
    }, 1500);
}

function addToHistory(entry) {
    calculationHistory.unshift(entry);
    if (calculationHistory.length > 20) {
        calculationHistory.pop();
    }
    saveHistory();
    updateHistoryPanel();
}

function updateHistoryPanel() {
    historyList.replaceChildren();
    calculationHistory.forEach((item) => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.textContent = item;
        historyItem.addEventListener('click', () => {
            if (item.includes('=')) {
                currentInput = item.split('=')[0].trim();
                pendingOp = null;
                updateDisplay();
            }
        });
        historyList.appendChild(historyItem);
    });
}

function memoryStore() {
    const val = Number(currentInput);
    if (!Number.isFinite(val) || currentInput === '') return;
    memory = val;
    memoryIndicator.style.display = 'block';
    addToHistory(`M = ${memory}`);
}

function memoryRecall() {
    currentInput = memory.toString();
    updateDisplay();
}

function memoryClear() {
    memory = 0;
    memoryIndicator.style.display = 'none';
    addToHistory('Memory cleared');
}

function memoryAdd() {
    const val = Number(currentInput);
    if (!Number.isFinite(val) || currentInput === '') return;
    memory += val;
    memoryIndicator.style.display = 'block';
    addToHistory(`M+ = ${memory}`);
}

function calculate() {
    if (!currentInput) return;

    try {
        let result;
        let calculationString;

        if (pendingOp) {
            const right = Number(currentInput);
            if (!Number.isFinite(right)) throw new Error('Invalid operand');
            if (pendingOp.type === 'powY') {
                result = Math.pow(pendingOp.left, right);
                calculationString = `${pendingOp.left} ^ ${right} = ${result}`;
            } else {
                if (right === 0) throw new Error('Modulo by zero');
                result = pendingOp.left % right;
                calculationString = `${pendingOp.left} % ${right} = ${result}`;
            }
            pendingOp = null;
        } else {
            result = window.SafeMathParser.evaluateExpression(currentInput);
            calculationString = `${currentInput} = ${result}`;
        }

        if (!Number.isFinite(result)) throw new Error('Hasil tidak valid');
        currentInput = result.toString();
        addToHistory(calculationString);
        historyEl.textContent = calculationString;
        updateDisplay();
    } catch {
        pendingOp = null;
        showError('Error');
        currentInput = '';
    }
}

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (btn) addButtonAnimation(btn);
});

document.addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT' && e.target.type === 'radio') return;
    const key = e.key;
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach((button) => {
        if (
            button.textContent === key ||
            (key === 'Enter' && button.textContent === '=') ||
            (key === 'Escape' && button.textContent === 'C')
        ) {
            addButtonAnimation(button);
        }
    });

    if ((key >= '0' && key <= '9') || key === '.') {
        appendNumber(key);
    } else if (['+', '-', '*', '/', '(', ')', '^', '%'].includes(key)) {
        appendOperator(key);
    } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        calculate();
    } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        clearAll();
    } else if (key === 'Backspace') {
        deleteLast();
    }
});

updateHistoryPanel();
clearAll();
