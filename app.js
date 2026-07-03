/**
 * App Controller - User Interactions and State Management
 * 
 * Binds DOM elements, handles button clicks and physical keyboard events,
 * manages the calculator display states, and interfaces with the parsing engine.
 */

import { CalculatorEngine } from './calculator-engine.js';

// DOM Elements
const expressionLine = document.getElementById('display-expression');
const inputLine = document.getElementById('display-input');
const angleIndicator = document.getElementById('angle-indicator');
const keypad = document.querySelector('.keypad');

// Calculator State
let expression = '';
let currentNumberBuffer = '';
let angleMode = 'DEG'; // 'DEG' or 'RAD'
let isCalculated = false;
let hasError = false;

// Operator character-to-display mapping
const OPERATOR_MAP = {
  '+': ' + ',
  '-': '-',    // Special: handled by handleOperator for unary/binary logic
  '×': ' × ',
  '÷': ' ÷ ',
  '^': ' ^ ',
};

// Initialize
function init() {
  clearAll();
  setupEventListeners();
}

// Reset calculator state
function clearAll() {
  expression = '';
  currentNumberBuffer = '';
  isCalculated = false;
  hasError = false;
  updateDisplays(false);
}

// Setup Event Listeners
function setupEventListeners() {
  // 1. Mouse Click Interface (delegated)
  keypad.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    triggerClickAnimation(btn);

    const val = btn.dataset.val;
    const action = btn.dataset.action;

    if (action) {
      handleAction(action);
    } else if (val) {
      handleInput(val);
    }
  });

  // 2. Physical Keyboard Interface
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    const key = e.key;

    // Digits
    if (key >= '0' && key <= '9') {
      e.preventDefault();
      handleInput(key);
      highlightKey(`btn-${key}`);
    }
    // Decimal
    else if (key === '.') {
      e.preventDefault();
      handleInput('.');
      highlightKey('btn-decimal');
    }
    // Operators via keyboard (send display-formatted versions)
    else if (key === '+') {
      e.preventDefault();
      handleInput('+');
      highlightKey('btn-add');
    } else if (key === '-') {
      e.preventDefault();
      handleInput('-');
      highlightKey('btn-subtract');
    } else if (key === '*') {
      e.preventDefault();
      handleInput('×');
      highlightKey('btn-multiply');
    } else if (key === '/') {
      e.preventDefault();
      handleInput('÷');
      highlightKey('btn-divide');
    } else if (key === '^') {
      e.preventDefault();
      handleInput('^');
      highlightKey('btn-power');
    } else if (key === '!') {
      e.preventDefault();
      handleInput('!');
      highlightKey('btn-factorial');
    } else if (key === '(') {
      e.preventDefault();
      handleInput('(');
      highlightKey('btn-lparen');
    } else if (key === ')') {
      e.preventDefault();
      handleInput(')');
      highlightKey('btn-rparen');
    }
    // Evaluate
    else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      handleAction('evaluate');
      highlightKey('btn-equals');
    }
    // Backspace
    else if (key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
      highlightKey('btn-backspace');
    }
    // Clear (Escape)
    else if (key === 'Escape') {
      e.preventDefault();
      handleAction('clear');
      highlightKey('btn-clear');
    }
    // Scientific function shortcuts
    else if (key.toLowerCase() === 's') {
      e.preventDefault();
      handleInput('sin(');
      highlightKey('btn-sin');
    } else if (key.toLowerCase() === 'o') {
      e.preventDefault();
      handleInput('cos(');
      highlightKey('btn-cos');
    } else if (key.toLowerCase() === 't') {
      e.preventDefault();
      handleInput('tan(');
      highlightKey('btn-tan');
    } else if (key.toLowerCase() === 'l') {
      e.preventDefault();
      handleInput('ln(');
      highlightKey('btn-ln');
    } else if (key.toLowerCase() === 'g') {
      e.preventDefault();
      handleInput('log(');
      highlightKey('btn-log');
    } else if (key.toLowerCase() === 'r') {
      e.preventDefault();
      handleInput('sqrt(');
      highlightKey('btn-sqrt');
    } else if (key.toLowerCase() === 'p') {
      e.preventDefault();
      handleInput('π');
      highlightKey('btn-pi');
    } else if (key.toLowerCase() === 'e') {
      e.preventDefault();
      handleInput('e');
      highlightKey('btn-e');
    } else if (key.toLowerCase() === 'c') {
      e.preventDefault();
      handleAction('clear');
      highlightKey('btn-clear');
    }
  });
}

// Pulse animation for tactile feel
function triggerClickAnimation(element) {
  element.style.transform = 'scale(0.95)';
  setTimeout(() => {
    element.style.transform = '';
  }, 100);
}

// Find and highlight key visually when typed on physical keyboard
function highlightKey(id) {
  const btn = document.getElementById(id);
  if (btn) {
    btn.classList.add('active-keyboard');
    triggerClickAnimation(btn);
    setTimeout(() => {
      btn.classList.remove('active-keyboard');
    }, 150);
  }
}

// Actions dispatcher
function handleAction(action) {
  if (action === 'clear') {
    clearAll();
  } else if (action === 'backspace') {
    handleBackspace();
  } else if (action === 'toggle-mode') {
    toggleAngleMode();
  } else if (action === 'evaluate') {
    evaluate();
  }
}

// Evaluate the current expression
function evaluate() {
  updateDisplays(true);
}

// Toggles degrees and radians
function toggleAngleMode() {
  if (angleMode === 'DEG') {
    angleMode = 'RAD';
    angleIndicator.textContent = 'RAD';
    angleIndicator.className = 'indicator active-rad';
  } else {
    angleMode = 'DEG';
    angleIndicator.textContent = 'DEG';
    angleIndicator.className = 'indicator active-deg';
  }
  // Recalculate display with new angle mode
  updateDisplays(false);
}

// Backspace deletion logic
function handleBackspace() {
  if (hasError || isCalculated) {
    clearAll();
    return;
  }

  if (expression.length === 0) return;

  // 1. Delete operators with surrounding spaces (e.g., " + ", " × ")
  const opPatterns = [' + ', ' - ', ' × ', ' ÷ ', ' ^ '];
  for (const pat of opPatterns) {
    if (expression.endsWith(pat)) {
      expression = expression.slice(0, -pat.length);
      currentNumberBuffer = '';
      updateDisplays(false);
      return;
    }
  }

  // 2. Delete scientific function names atomically
  const functions = ['asin(', 'acos(', 'atan(', 'sin(', 'cos(', 'tan(', 'log(', 'ln(', 'sqrt('];
  for (const f of functions) {
    if (expression.endsWith(f)) {
      expression = expression.slice(0, -f.length);
      currentNumberBuffer = '';
      updateDisplays(false);
      return;
    }
  }

  // 3. Delete ^2 atomically
  if (expression.endsWith('^2')) {
    expression = expression.slice(0, -2);
    currentNumberBuffer = '';
    updateDisplays(false);
    return;
  }

  // 4. Delete normal single character
  expression = expression.slice(0, -1);
  if (currentNumberBuffer.length > 0) {
    currentNumberBuffer = currentNumberBuffer.slice(0, -1);
  }

  updateDisplays(false);
}

// =====================================================
// Central input handler for all button clicks & keyboard
// =====================================================
function handleInput(val) {
  if (hasError) {
    clearAll();
  }

  // Route operator characters to handleOperator
  if (OPERATOR_MAP[val] !== undefined) {
    handleOperator(val);
    return;
  }

  // After a calculation, decide whether to chain or start fresh
  if (isCalculated) {
    if (val === '!' || val === '^2') {
      // Chain factorial or square to the previous result
      expression = inputLine.textContent + val;
      isCalculated = false;
      currentNumberBuffer = '';
      updateDisplays(false);
      return;
    } else if (val === '(' || val === ')') {
      // Start fresh for parenthesized sub-expressions
      expression = '';
      currentNumberBuffer = '';
      isCalculated = false;
    } else if (/^[a-z]+\($/.test(val)) {
      // Scientific function pressed after evaluation: start fresh with function
      expression = '';
      currentNumberBuffer = '';
      isCalculated = false;
    } else {
      // Any digit, constant, or decimal: overwrite
      expression = '';
      currentNumberBuffer = '';
      isCalculated = false;
    }
  }

  const isDigit = val >= '0' && val <= '9';

  if (isDigit || val === '.') {
    // Reject duplicate decimals in current number segment
    if (val === '.' && currentNumberBuffer.includes('.')) {
      return;
    }
    // Prevent typing multiple leading zeros
    if (val === '0' && currentNumberBuffer === '0') {
      return;
    }
    // Auto-replace single leading zero with new digit (e.g., 05 → 5)
    if (isDigit && val !== '0' && currentNumberBuffer === '0') {
      expression = expression.slice(0, -1);
      currentNumberBuffer = '';
    }

    expression += val;
    currentNumberBuffer += val;
  } else if (val === 'π' || val === 'e') {
    expression += val;
    currentNumberBuffer = val;
  } else if (val === '^2') {
    expression += '^2';
    currentNumberBuffer = '';
  } else {
    // Functions: sin(, cos(, parentheses, factorial, etc.
    expression += val;
    currentNumberBuffer = '';
  }

  updateDisplays(false);
}

// ==========================================
// Handles mathematical operators (+, -, ×, ÷, ^)
// ==========================================
function handleOperator(rawOp) {
  if (hasError) {
    clearAll();
  }

  if (isCalculated) {
    // Chain operator on previous result
    expression = String(inputLine.textContent);
    isCalculated = false;
  }

  currentNumberBuffer = '';

  // Minus is special: can be unary or binary
  if (rawOp === '-') {
    const trimmed = expression.trim();
    if (
      expression.length === 0 ||
      expression.endsWith('(') ||
      expression.endsWith(' + ') ||
      expression.endsWith(' - ') ||
      expression.endsWith(' × ') ||
      expression.endsWith(' ÷ ') ||
      expression.endsWith(' ^ ')
    ) {
      expression += '-'; // unary minus
    } else {
      expression += ' - '; // binary subtraction
    }
  } else {
    // +, ×, ÷, ^
    const displayOp = OPERATOR_MAP[rawOp] || ` ${rawOp} `;
    if (expression.length === 0) {
      expression = '0' + displayOp;
    } else if (expression.endsWith(' ')) {
      // Replace previous operator
      const opPatterns = [' + ', ' - ', ' × ', ' ÷ ', ' ^ '];
      for (const pat of opPatterns) {
        if (expression.endsWith(pat)) {
          expression = expression.slice(0, -pat.length);
          break;
        }
      }
      expression += displayOp;
    } else {
      expression += displayOp;
    }
  }

  updateDisplays(false);
}

// ==========================================
// Re-renders the display elements
// ==========================================
function updateDisplays(isFinal = false) {
  expressionLine.textContent = expression || '';

  // Auto-scroll to latest content
  setTimeout(() => {
    expressionLine.scrollLeft = expressionLine.scrollWidth;
    inputLine.scrollLeft = inputLine.scrollWidth;
  }, 10);

  if (isFinal) {
    if (expression.trim() === '') {
      inputLine.textContent = '0';
      inputLine.classList.remove('text-error');
      return;
    }

    const result = CalculatorEngine.evaluate(expression, angleMode);

    if (typeof result === 'string' && result.includes('Error')) {
      inputLine.textContent = result;
      inputLine.classList.add('text-error');
      hasError = true;
    } else {
      inputLine.textContent = result;
      inputLine.classList.remove('text-error');
      hasError = false;
      isCalculated = true;
    }
  } else {
    // Live preview while typing
    if (expression.trim() === '') {
      inputLine.textContent = '0';
      inputLine.classList.remove('text-error');
      return;
    }

    const runningResult = CalculatorEngine.evaluate(expression, angleMode);

    if (typeof runningResult === 'number' || (typeof runningResult === 'string' && !runningResult.includes('Error'))) {
      inputLine.textContent = runningResult;
      inputLine.classList.remove('text-error');
    } else {
      // Incomplete expression - show current buffer
      inputLine.textContent = currentNumberBuffer || '0';
      inputLine.classList.remove('text-error');
    }
  }
}

// Start app
document.addEventListener('DOMContentLoaded', init);
