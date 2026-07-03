# Precision Scientific Calculator

A modern, high-performance, responsive **Scientific Calculator** built with vanilla web technologies (HTML5, CSS3, JavaScript). Featuring a custom-built mathematical expression engine, a sleek dark glassmorphism interface, and extensive dual-input physical keyboard mapping, this project is fully modular and optimized for instant deployment to **GitHub Pages**.

## 🚀 Live Demo
Once deployed, you can access your live portfolio calculator here:
`https://<your-username>.github.io/<your-repository-name>/`

---

## ✨ Features

- **Custom Parsing Engine:** Built from scratch using a **Recursive Descent Parser** to execute standard PEMDAS/BODMAS mathematical hierarchies without utilizing JavaScript's unsafe `eval()` function.
- **Glassmorphic UI Design:** A beautiful dark-theme interface utilizing CSS variables, background blurs (`backdrop-filter`), smooth neon accent glows, and interactive scaling animations to simulate mechanical keypresses.
- **Dual-Input Mechanics:** Fully responsive mouse clicks combined with a comprehensive mapping of physical computer keyboards.
- **Dual-Line Display:** 
  - **Top Line:** Shows the running mathematical expression (e.g., `sin(45) + 12`).
  - **Bottom Line:** Displays the current number being typed or the final computed result.
- **Live Preview:** Renders calculated values on-the-fly in the bottom display as you type valid mathematical inputs.
- **Angle Mode Toggle:** Easily toggle between **Degrees (DEG)** and **Radians (RAD)**. Trigonometric calculations automatically adapt, converting outputs and inputs as appropriate.
- **Robust Error Handling:** Detects and flags specific issues with detailed messaging:
  - `Math Error: Division by Zero` (e.g. `5 / 0`)
  - `Math Error: Negative Root` (e.g. `sqrt(-4)`)
  - `Math Error: Log Domain` (e.g. `log(0)` or `ln(-1)`)
  - `Syntax Error` (e.g. `3.14.15`, mismatching closing parenthesis, or adjacent operations like `5 + * 3`)
  - `Overflow Error` (e.g. results exceeding `1.79e308` or factorials above `170!`)

---

## ⌨️ Physical Keyboard Mapping

The application is equipped with full keyboard listeners for rapid calculation:

| Key Press | Calculator Key / Function |
|:---|:---|
| `0` - `9` | Digits `0` - `9` |
| `.` | Decimal Point |
| `+` | Plus (`+`) |
| `-` | Minus (`-`) |
| `*` | Multiply (`×`) |
| `/` | Divide (`÷`) |
| `^` | Exponentiation / Power (`^`) |
| `!` | Factorial (`!`) |
| `(` , `)` | Parentheses |
| `Enter` or `=` | Evaluate (`=`) |
| `Backspace` | Backspace (`⌫`) |
| `Escape` or `c` | Clear All (`C`) |
| `s` | Sine Function (`sin(`) |
| `o` | Cosine Function (`cos(`) |
| `t` | Tangent Function (`tan(`) |
| `l` | Natural Logarithm (`ln(`) |
| `g` | Logarithm Base-10 (`log(`) |
| `r` | Square Root Function (`sqrt(`) |
| `p` | Pi Constant (`π`) |
| `e` | Euler's Constant (`e`) |

---

## 📁 Repository Structure

```
├── index.html               # Semantic HTML structure & button layout
├── style.css                # Premium dark glassmorphism styling & responsiveness
├── app.js                   # Application state manager & DOM/Keyboard listeners
├── calculator-engine.js     # Mathematical tokenizer & recursive descent parser
└── README.md                # Project documentation & guides
```

---

## 📐 Mathematical Engine Logic

The engine in `calculator-engine.js` operates in three phases:
1. **Tokenization:** Performs a character-by-character scan, grouping items into token types (`NUMBER`, `OPERATOR`, `FUNCTION`, `CONSTANT`, `LPAREN`, `RPAREN`). It asserts that numbers contain at most one decimal point.
2. **Implicit Multiplication & Auto-Correction:**
   - Detects patterns like `2pi` or `(2)(3)` and automatically inserts multiplication operators (`2 * pi`, `(2) * (3)`).
   - Tallies parenthesis balances. If any unclosed parentheses remain when evaluating, they are implicitly closed at the end of the token stream. Unbalanced trailing right parentheses throw a `Syntax Error`.
3. **AST Evaluation:** Evaluates operators in order of precedence (BODMAS/PEMDAS):
   - **Precedence 1 (Lowest):** Binary `+`, `-`
   - **Precedence 2:** Binary `*`, `/`
   - **Precedence 3:** Binary `^` (Right-Associative, e.g. `2^3^2` evaluates as `2^(3^2) = 512`)
   - **Precedence 4:** Postfix Unary `!` (Factorial)
   - **Precedence 5 (Highest):** Unary prefix `+`/`-`, constant values, parenthesized groupings, and functions (`sin`, `cos`, `tan`, etc.)

---

## 🔧 Running Locally

Since the project uses ES Modules (`import`/`export`), opening `index.html` directly from your local filesystem using the `file://` protocol may trigger browser CORS security blocks. To run it locally:

### Option 1: Use VS Code Live Server
1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Click the **Go Live** button at the bottom-right corner of the window.

### Option 2: Run a Simple Local Server
Using terminal commands:

**Node.js (npx):**
```bash
npx http-server
```
or
```bash
npx local-server
```

**Python:**
```bash
python -m http.server
```

Once running, navigate to `http://localhost:8080` (or the port specified in your console).

---

## ☁️ Deploying to GitHub Pages

Deploying this modular project to your GitHub profile is quick and requires no compilation step:

1. Create a new repository on GitHub named `calculator`.
2. Initialize Git in your project folder, commit the files, and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Completed Scientific Calculator"
   git branch -M main
   git remote add origin https://github.com/your-username/calculator.git
   git push -u origin main
   ```
3. On GitHub, navigate to your repository's **Settings** tab.
4. Click on **Pages** in the left sidebar menu.
5. Under **Build and deployment**, set the source to **Deploy from a branch**.
6. Select the **main** branch and the `/ (root)` folder, then click **Save**.

Your site will be live at `https://your-username.github.io/calculator/` within a minute!
