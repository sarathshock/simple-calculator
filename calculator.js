function calculate(a, op, b) {
  if (op === "/" && b === 0) return "Error";
  const result = { "+": a + b, "-": a - b, "*": a * b, "/": a / b }[op];
  // Round away floating-point noise, so 0.1 + 0.2 shows 0.3
  return Number.isFinite(result) ? String(Number(result.toPrecision(12))) : "Error";
}

function createCalculator() {
  let current = "0";
  let stored = null;
  let operator = null;
  let startNew = true; // the next digit begins a new number

  function reset() {
    current = "0";
    stored = null;
    operator = null;
    startNew = true;
  }

  // Handles one key and returns the text to display
  return function press(key) {
    if (current === "Error") reset();

    if (/^[0-9.]$/.test(key)) {
      if (startNew) current = "0";
      startNew = false;
      if (key === ".") {
        if (!current.includes(".")) current += ".";
      } else {
        current = current === "0" ? key : current + key;
      }
    } else if (/^[-+*/]$/.test(key)) {
      if (operator && !startNew) current = calculate(stored, operator, Number(current));
      if (current !== "Error") {
        stored = Number(current);
        operator = key;
      }
      startNew = true;
    } else if (key === "=" || key === "Enter") {
      if (operator) current = calculate(stored, operator, Number(current));
      operator = null;
      startNew = true;
    } else if (key === "Backspace") {
      if (!startNew) current = current.slice(0, -1) || "0";
    } else if (key === "Escape") {
      reset();
    }
    return current;
  };
}

if (typeof document !== "undefined") {
  const display = document.getElementById("display");
  const press = createCalculator();

  document.querySelector(".keys").addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) display.textContent = press(button.dataset.key);
  });

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (/^([0-9.=+*/-]|Enter|Backspace|Escape)$/.test(event.key)) {
      event.preventDefault();
      display.textContent = press(event.key);
    }
  });
}

if (typeof module !== "undefined") module.exports = { calculate, createCalculator };
