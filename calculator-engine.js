/**
 * Calculator Engine - Core Mathematical Parser & Evaluator
 * 
 * Handles expression tokenization, syntax validation, implicit multiplication,
 * and mathematical evaluation using a recursive descent parser.
 * Implements strict math and syntax rules.
 */

export class CalculatorEngine {
  /**
   * Evaluates a mathematical expression string.
   * @param {string} expression - The math expression to evaluate.
   * @param {string} angleMode - 'DEG' (Degrees) or 'RAD' (Radians).
   * @returns {number|string} The numerical result or an error message.
   */
  static evaluate(expression, angleMode = 'DEG') {
    try {
      // 1. Clean expression (replace visual symbols with standard operators)
      let cleaned = expression
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/π/g, 'pi');

      // 2. Tokenize
      let tokens = this.tokenize(cleaned);

      if (tokens.length === 0) {
        return 0;
      }

      // 3. Process Implicit Multiplication & Handle Unclosed Parentheses
      tokens = this.processImplicitMultiplication(tokens);
      tokens = this.handleUnclosedParentheses(tokens);

      // 4. Validate syntax patterns
      this.validateTokens(tokens);

      // 5. Parse and Evaluate AST
      const parser = new TokenParser(tokens, angleMode);
      const result = parser.parse();

      // 6. Round to avoid floating point precision issues (e.g. 0.1 + 0.2)
      // Standard scientific calculators usually round to 10-12 decimal places for display.
      if (typeof result === 'number' && !isNaN(result) && isFinite(result)) {
        // Let's format and round, keeping scientific notation for extremely large/small values
        return this.formatResult(result);
      }

      return result;
    } catch (error) {
      return error.message;
    }
  }

  /**
   * Scans expression string and converts to tokens.
   */
  static tokenize(str) {
    const tokens = [];
    let i = 0;

    const isDigit = (c) => c >= '0' && c <= '9';
    const isLetter = (c) => (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z');

    while (i < str.length) {
      const char = str[i];

      // Skip whitespace
      if (char === ' ' || char === '\t' || char === '\r' || char === '\n') {
        i++;
        continue;
      }

      // Numbers (with decimal validation)
      if (isDigit(char) || char === '.') {
        let numStr = '';
        let dotCount = 0;
        while (i < str.length && (isDigit(str[i]) || str[i] === '.')) {
          if (str[i] === '.') {
            dotCount++;
            if (dotCount > 1) {
              throw new Error('Syntax Error');
            }
          }
          numStr += str[i];
          i++;
        }
        i--; // Adjust index for main loop increment
        if (numStr === '.') {
          throw new Error('Syntax Error');
        }
        tokens.push({ type: 'NUMBER', value: parseFloat(numStr) });
      }
      // Parentheses
      else if (char === '(') {
        tokens.push({ type: 'LPAREN', value: '(' });
      } else if (char === ')') {
        tokens.push({ type: 'RPAREN', value: ')' });
      }
      // Operators
      else if (['+', '-', '*', '/', '^', '!'].includes(char)) {
        tokens.push({ type: 'OPERATOR', value: char });
      }
      // Alphabetical functions, constants, or variables
      else if (isLetter(char)) {
        let name = '';
        while (i < str.length && isLetter(str[i])) {
          name += str[i];
          i++;
        }
        i--; // Adjust index
        name = name.toLowerCase();

        if (name === 'pi' || name === 'e') {
          tokens.push({ type: 'CONSTANT', value: name });
        } else if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'log', 'ln', 'sqrt'].includes(name)) {
          tokens.push({ type: 'FUNCTION', value: name });
        } else {
          throw new Error('Syntax Error');
        }
      } else {
        throw new Error('Syntax Error');
      }

      i++;
    }

    return tokens;
  }

  /**
   * Inserts implicit multiplication tokens where applicable:
   * e.g., 2pi -> 2 * pi, (2)(3) -> (2) * (3), 5sin(30) -> 5 * sin(30)
   */
  static processImplicitMultiplication(tokens) {
    const result = [];
    for (let i = 0; i < tokens.length; i++) {
      const current = tokens[i];
      if (i > 0) {
        const prev = tokens[i - 1];
        
        const isPrevImplicitMultiplier = 
          prev.type === 'NUMBER' || 
          prev.type === 'CONSTANT' || 
          prev.type === 'RPAREN' || 
          (prev.type === 'OPERATOR' && prev.value === '!');
          
        const isCurrImplicitMultiplicand = 
          current.type === 'NUMBER' || 
          current.type === 'CONSTANT' || 
          current.type === 'LPAREN' || 
          current.type === 'FUNCTION';
          
        if (isPrevImplicitMultiplier && isCurrImplicitMultiplicand) {
          result.push({ type: 'OPERATOR', value: '*' });
        }
      }
      result.push(current);
    }
    return result;
  }

  /**
   * Handles unclosed parentheses at the end of the expression.
   * If there are open parentheses left, implicitly closes them.
   * Throws error if there are unmatched closing parentheses.
   */
  static handleUnclosedParentheses(tokens) {
    let balance = 0;
    for (const t of tokens) {
      if (t.type === 'LPAREN') {
        balance++;
      } else if (t.type === 'RPAREN') {
        balance--;
        if (balance < 0) {
          throw new Error('Syntax Error');
        }
      }
    }

    // Implicitly close open parentheses by appending ')'
    const closedTokens = [...tokens];
    while (balance > 0) {
      closedTokens.push({ type: 'RPAREN', value: ')' });
      balance--;
    }
    return closedTokens;
  }

  /**
   * Performs high-level syntax validation on token patterns.
   */
  static validateTokens(tokens) {
    if (tokens.length === 0) return;

    // Check first token
    const first = tokens[0];
    if (first.type === 'OPERATOR' && ['*', '/', '^', '!'].includes(first.value)) {
      throw new Error('Syntax Error');
    }
    if (first.type === 'RPAREN') {
      throw new Error('Syntax Error');
    }

    // Check last token
    const last = tokens[tokens.length - 1];
    if (last.type === 'OPERATOR' && ['+', '-', '*', '/', '^'].includes(last.value)) {
      throw new Error('Syntax Error');
    }

    // Check consecutive binary operators
    const binaryOps = ['+', '-', '*', '/', '^'];
    for (let i = 0; i < tokens.length - 1; i++) {
      const t1 = tokens[i];
      const t2 = tokens[i + 1];

      // Two consecutive operators: reject if the second is a binary operator that is not '-'
      if (t1.type === 'OPERATOR' && binaryOps.includes(t1.value)) {
        if (t2.type === 'OPERATOR' && ['+', '*', '/', '^'].includes(t2.value)) {
          throw new Error('Syntax Error');
        }
      }
      
      // Empty parenthesis Check e.g. "()"
      if (t1.type === 'LPAREN' && t2.type === 'RPAREN') {
        throw new Error('Syntax Error');
      }
    }
  }

  /**
   * Formats numbers to avoid JS precision anomalies (e.g. 0.30000000000000004 -> 0.3)
   * and limits long decimals while preserving scientific notations.
   */
  static formatResult(num) {
    if (Math.abs(num) > 1e15 || (Math.abs(num) < 1e-15 && num !== 0)) {
      // Use scientific notation for extremely large/small numbers
      const str = num.toExponential(10);
      // Clean up e.g. 1.2000000000e+5 -> 1.2e+5
      return str.replace(/\.?0+e/, 'e');
    }
    
    // Standard floating-point cleanup
    // Limit decimal precision to 12 digits
    const fixed = parseFloat(num.toFixed(12));
    
    // If it's a whole number or simple decimal, return it
    return fixed;
  }
}

/**
 * Token Parser - Recursive Descent AST Evaluator
 */
class TokenParser {
  constructor(tokens, angleMode) {
    this.tokens = tokens;
    this.angleMode = angleMode;
    this.index = 0;
  }

  peek() {
    return this.tokens[this.index];
  }

  get() {
    return this.tokens[this.index++];
  }

  parse() {
    const val = this.expression();
    if (this.index < this.tokens.length) {
      throw new Error('Syntax Error');
    }
    if (isNaN(val)) {
      throw new Error('Math Error');
    }
    if (!isFinite(val)) {
      throw new Error('Overflow Error');
    }
    // Strict overflow limit
    if (Math.abs(val) > 1.7976931348623157e+308) {
      throw new Error('Overflow Error');
    }
    return val;
  }

  // Precedence level 1 (Lowest): Addition & Subtraction
  expression() {
    let val = this.term();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && (token.value === '+' || token.value === '-')) {
        const op = this.get().value;
        const nextVal = this.term();
        if (op === '+') {
          val = val + nextVal;
        } else {
          val = val - nextVal;
        }
      } else {
        break;
      }
    }
    return val;
  }

  // Precedence level 2: Multiplication & Division
  term() {
    let val = this.factor();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && (token.value === '*' || token.value === '/')) {
        const op = this.get().value;
        const nextVal = this.factor();
        if (op === '*') {
          val = val * nextVal;
        } else {
          if (nextVal === 0) {
            throw new Error('Math Error: Division by Zero');
          }
          val = val / nextVal;
        }
      } else {
        break;
      }
    }
    return val;
  }

  // Precedence level 3: Exponentiation (Right-Associative)
  factor() {
    let val = this.power();
    const token = this.peek();
    if (token && token.type === 'OPERATOR' && token.value === '^') {
      this.get(); // consume '^'
      const nextVal = this.factor(); // recursion for right-associativity
      
      if (val === 0 && nextVal < 0) {
        throw new Error('Math Error: Division by Zero');
      }
      
      if (val < 0 && !Number.isInteger(nextVal)) {
        throw new Error('Math Error: Negative Root'); // complex number output not supported
      }

      // Check for exponents that cause immediate overflow or NaN
      if (Math.abs(nextVal) > 100000 && Math.abs(val) > 1) {
        throw new Error('Overflow Error');
      }
      
      const res = Math.pow(val, nextVal);
      if (isNaN(res)) {
        throw new Error('Math Error');
      }
      return res;
    }
    return val;
  }

  // Precedence level 4: Postfix Factorial
  power() {
    let val = this.primary();
    while (true) {
      const token = this.peek();
      if (token && token.type === 'OPERATOR' && token.value === '!') {
        this.get(); // consume '!'
        
        // Factorial is only defined for non-negative integers
        if (val < 0 || !Number.isInteger(val)) {
          throw new Error('Math Error');
        }
        if (val > 170) {
          throw new Error('Overflow Error');
        }
        
        val = this.factorial(val);
      } else {
        break;
      }
    }
    return val;
  }

  factorial(n) {
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let i = 2; i <= n; i++) {
      res *= i;
    }
    return res;
  }

  // Precedence level 5 (Highest): Primary atoms, constants, parenthesized groups, unary prefix, functions
  primary() {
    const token = this.peek();
    if (!token) {
      throw new Error('Syntax Error');
    }

    if (token.type === 'NUMBER') {
      return this.get().value;
    }

    if (token.type === 'CONSTANT') {
      const name = this.get().value;
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      throw new Error('Syntax Error');
    }

    if (token.type === 'FUNCTION') {
      const funcName = this.get().value;
      const next = this.peek();
      if (!next || next.type !== 'LPAREN') {
        throw new Error('Syntax Error');
      }
      this.get(); // consume '('
      const arg = this.expression();
      const close = this.get(); // consume ')'
      if (!close || close.type !== 'RPAREN') {
        throw new Error('Syntax Error');
      }
      return this.evaluateFunction(funcName, arg);
    }

    if (token.type === 'LPAREN') {
      this.get(); // consume '('
      const val = this.expression();
      const close = this.get(); // consume ')'
      if (!close || close.type !== 'RPAREN') {
        throw new Error('Syntax Error');
      }
      return val;
    }

    // Unary negative sign representing negative values
    if (token.type === 'OPERATOR' && token.value === '-') {
      this.get(); // consume '-'
      return -this.primary();
    }

    // Unary positive sign
    if (token.type === 'OPERATOR' && token.value === '+') {
      this.get(); // consume '+'
      return this.primary();
    }

    throw new Error('Syntax Error');
  }

  evaluateFunction(name, arg) {
    const isDeg = this.angleMode === 'DEG';

    switch (name) {
      case 'sin': {
        const rad = isDeg ? arg * (Math.PI / 180) : arg;
        const val = Math.sin(rad);
        return Math.abs(val) < 1e-15 ? 0 : val;
      }
      case 'cos': {
        const rad = isDeg ? arg * (Math.PI / 180) : arg;
        const val = Math.cos(rad);
        return Math.abs(val) < 1e-15 ? 0 : val;
      }
      case 'tan': {
        const rad = isDeg ? arg * (Math.PI / 180) : arg;
        // Undefined trig check: cos is 0
        if (Math.abs(Math.cos(rad)) < 1e-14) {
          throw new Error('Math Error');
        }
        const val = Math.tan(rad);
        return Math.abs(val) < 1e-15 ? 0 : val;
      }
      case 'asin': {
        if (arg < -1 || arg > 1) {
          throw new Error('Math Error');
        }
        const rad = Math.asin(arg);
        return isDeg ? rad * (180 / Math.PI) : rad;
      }
      case 'acos': {
        if (arg < -1 || arg > 1) {
          throw new Error('Math Error');
        }
        const rad = Math.acos(arg);
        return isDeg ? rad * (180 / Math.PI) : rad;
      }
      case 'atan': {
        const rad = Math.atan(arg);
        return isDeg ? rad * (180 / Math.PI) : rad;
      }
      case 'ln': {
        if (arg <= 0) {
          throw new Error('Math Error: Log Domain');
        }
        return Math.log(arg);
      }
      case 'log': {
        if (arg <= 0) {
          throw new Error('Math Error: Log Domain');
        }
        return Math.log10(arg);
      }
      case 'sqrt': {
        if (arg < 0) {
          throw new Error('Math Error: Negative Root');
        }
        return Math.sqrt(arg);
      }
      default:
        throw new Error('Syntax Error');
    }
  }
}
