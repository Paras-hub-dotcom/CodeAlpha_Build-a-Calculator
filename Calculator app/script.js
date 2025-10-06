document.addEventListener('DOMContentLoaded', () => {
    const display = document.getElementById('display');
    const buttonsContainer = document.querySelector('.buttons');
    let shouldResetDisplay = false;

    // --- Core Functions ---

    /**
     * Calculates the result of a given mathematical expression.
     * Uses the Function constructor for safer evaluation than eval().
     * @param {string} expression - The mathematical expression to evaluate.
     * @returns {number|string} The result of the calculation or 'Error'.
     */
    const calculate = (expression) => {
        try {
            // Replace display symbols with evaluatable operators
            const sanitizedExpression = expression.replace(/×/g, '*').replace(/÷/g, '/');
            // Use the Function constructor for safer evaluation
            return new Function('return ' + sanitizedExpression)();
        } catch (error) {
            return 'Error';
        }
    };

    /**
     * Updates the display with a new value.
     * @param {string} value - The character to append to the display.
     */
    const updateDisplay = (value) => {
        // Reset the display if the previous action was a calculation
        if (shouldResetDisplay) {
            display.value = '';
            shouldResetDisplay = false;
        }
        display.value += value;
        adjustFontSize();
    };
    
    /**
     * Adjusts the display's font size for long numbers to prevent overflow.
     */
    const adjustFontSize = () => {
        const maxLength = 9; // Character limit before font shrinks
        if (display.value.length > maxLength) {
            display.classList.add('display-shrink');
        } else {
            display.classList.remove('display-shrink');
        }
    };

    /**
     * Adds a temporary "pressed" class to a button for visual feedback.
     * @param {HTMLElement} button - The button element to animate.
     */
    const animateButton = (button) => {
        if (button) {
            button.classList.add('pressed');
            setTimeout(() => button.classList.remove('pressed'), 150);
        }
    };

    // --- Main Event Handler ---
    
    /**
     * Handles all logic when a calculator button is activated.
     * @param {HTMLElement} button - The button element that was activated.
     */
    const handleButtonClick = (button) => {
        const { value, id } = button;

        if (id === 'clear') {
            display.value = '';
            shouldResetDisplay = false;
        } else if (id === 'backspace') {
            display.value = display.value.slice(0, -1);
            shouldResetDisplay = false; // Allow continuing an expression after backspace
        } else if (id === 'equals') {
            if (display.value) {
                const result = calculate(display.value);
                display.value = result;
                shouldResetDisplay = true;
            }
        } else {
            // --- Input Validation ---
            const lastChar = display.value.slice(-1);
            const isOperator = ['+', '-', '×', '÷'].includes(value);
            const lastCharIsOperator = ['+', '-', '×', '÷'].includes(lastChar);
            const isDecimal = value === '.';
            
            // 1. Prevent multiple operators in a row (e.g., 5++3)
            // 2. Prevent starting an expression with an operator (except '-')
            if (isOperator && (lastCharIsOperator || (display.value === '' && value !== '-'))) return;
            
            // 3. Prevent multiple decimals in the same number segment (e.g., 5.5.5)
            if (isDecimal && display.value.split(/[\+\-\×\÷]/).pop().includes('.')) return;

            updateDisplay(value);
        }
        adjustFontSize();
    };

    // --- Event Listeners ---
    
    // Use event delegation on the parent container for better performance
    buttonsContainer.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            animateButton(e.target);
            handleButtonClick(e.target);
        }
    });

    // Handle keyboard support
    document.addEventListener('keydown', (e) => {
        const button = document.querySelector(`button[data-key="${e.key}"]`);
        if (button) {
            e.preventDefault();
            animateButton(button);
            handleButtonClick(button);
        } else if (e.key === 'Enter') { // Alias "Enter" for the equals button
            e.preventDefault();
            const equalsButton = document.getElementById('equals');
            animateButton(equalsButton);
            handleButtonClick(equalsButton);
        }
    });
});