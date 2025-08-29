/**
 * VALIDATOR.JS - Input Validation Utilities
 * Centralized validation functions for user inputs
 */

class Validator {
    /**
     * Validate player name
     * @param {string} name - Player name to validate
     * @returns {object} Validation result
     */
    static validatePlayerName(name) {
        const rules = GAME_CONSTANTS.VALIDATION.PLAYER_NAME;
        
        const result = {
            isValid: true,
            errors: [],
            sanitized: name
        };

        // Check if name exists
        if (!name || typeof name !== 'string') {
            result.isValid = false;
            result.errors.push('Player name is required');
            return result;
        }

        // Trim whitespace
        const trimmed = name.trim();
        result.sanitized = trimmed;

        // Check minimum length
        if (trimmed.length < rules.MIN_LENGTH) {
            result.isValid = false;
            result.errors.push(`Player name must be at least ${rules.MIN_LENGTH} character(s)`);
        }

        // Check maximum length
        if (trimmed.length > rules.MAX_LENGTH) {
            result.isValid = false;
            result.errors.push(`Player name must be no more than ${rules.MAX_LENGTH} characters`);
        }

        // Check pattern (alphanumeric, spaces, hyphens, underscores)
        if (!rules.PATTERN.test(trimmed)) {
            result.isValid = false;
            result.errors.push('Player name can only contain letters, numbers, spaces, hyphens, and underscores');
        }

        return result;
    }

    /**
     * Validate that two player names are different
     * @param {string} name1 - First player name
     * @param {string} name2 - Second player name
     * @returns {object} Validation result
     */
    static validateUniquePlayerNames(name1, name2) {
        const result = {
            isValid: true,
            errors: []
        };

        if (name1.trim().toLowerCase() === name2.trim().toLowerCase()) {
            result.isValid = false;
            result.errors.push('Player names must be different');
        }

        return result;
    }

    /**
     * Validate tournament rounds
     * @param {number} rounds - Number of rounds
     * @returns {object} Validation result
     */
    static validateTournamentRounds(rounds) {
        const result = {
            isValid: true,
            errors: [],
            sanitized: rounds
        };

        // Convert to number if string
        const numRounds = parseInt(rounds);
        result.sanitized = numRounds;

        // Check if valid number
        if (isNaN(numRounds)) {
            result.isValid = false;
            result.errors.push('Tournament rounds must be a valid number');
            return result;
        }

        // Check minimum rounds
        if (numRounds < GAME_CONSTANTS.TOURNAMENT.MIN_ROUNDS) {
            result.isValid = false;
            result.errors.push(`Tournament must have at least ${GAME_CONSTANTS.TOURNAMENT.MIN_ROUNDS} round(s)`);
        }

        // Check maximum rounds
        if (numRounds > GAME_CONSTANTS.TOURNAMENT.MAX_ROUNDS) {
            result.isValid = false;
            result.errors.push(`Tournament can have at most ${GAME_CONSTANTS.TOURNAMENT.MAX_ROUNDS} rounds`);
        }

        return result;
    }

    /**
     * Validate game mode
     * @param {string} mode - Game mode to validate
     * @returns {object} Validation result
     */
    static validateGameMode(mode) {
        const result = {
            isValid: true,
            errors: [],
            sanitized: mode
        };

        const validModes = Object.values(GAME_CONSTANTS.GAME_MODES);
        
        if (!validModes.includes(mode)) {
            result.isValid = false;
            result.errors.push(`Invalid game mode. Must be one of: ${validModes.join(', ')}`);
        }

        return result;
    }

    /**
     * Validate AI difficulty
     * @param {string} difficulty - AI difficulty level
     * @returns {object} Validation result
     */
    static validateAIDifficulty(difficulty) {
        const result = {
            isValid: true,
            errors: [],
            sanitized: difficulty
        };

        const validDifficulties = Object.values(GAME_CONSTANTS.AI_DIFFICULTY);
        
        if (!validDifficulties.includes(difficulty)) {
            result.isValid = false;
            result.errors.push(`Invalid AI difficulty. Must be one of: ${validDifficulties.join(', ')}`);
        }

        return result;
    }

    /**
     * Validate cell index for game board
     * @param {number} cellIndex - Cell index (0-8)
     * @returns {object} Validation result
     */
    static validateCellIndex(cellIndex) {
        const result = {
            isValid: true,
            errors: [],
            sanitized: cellIndex
        };

        // Convert to number if string
        const index = parseInt(cellIndex);
        result.sanitized = index;

        // Check if valid number
        if (isNaN(index)) {
            result.isValid = false;
            result.errors.push('Cell index must be a valid number');
            return result;
        }

        // Check range (0-8 for 9-cell board)
        if (index < 0 || index >= GAME_CONSTANTS.BOARD_SIZE) {
            result.isValid = false;
            result.errors.push(`Cell index must be between 0 and ${GAME_CONSTANTS.BOARD_SIZE - 1}`);
        }

        return result;
    }

    /**
     * Validate email format (for future features)
     * @param {string} email - Email to validate
     * @returns {object} Validation result
     */
    static validateEmail(email) {
        const result = {
            isValid: true,
            errors: [],
            sanitized: email ? email.trim().toLowerCase() : ''
        };

        if (!email) {
            result.isValid = false;
            result.errors.push('Email is required');
            return result;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(result.sanitized)) {
            result.isValid = false;
            result.errors.push('Invalid email format');
        }

        return result;
    }

    /**
     * Sanitize HTML content to prevent XSS
     * @param {string} content - Content to sanitize
     * @returns {string} Sanitized content
     */
    static sanitizeHTML(content) {
        if (!content) return '';
        
        const div = document.createElement('div');
        div.textContent = content;
        return div.innerHTML;
    }

    /**
     * Validate form data against multiple rules
     * @param {object} formData - Form data to validate
     * @param {object} rules - Validation rules
     * @returns {object} Validation result with all errors
     */
    static validateForm(formData, rules) {
        const result = {
            isValid: true,
            errors: {},
            sanitized: {}
        };

        Object.keys(rules).forEach(field => {
            const value = formData[field];
            const rule = rules[field];
            
            if (rule.required && (!value || value.trim() === '')) {
                result.isValid = false;
                result.errors[field] = result.errors[field] || [];
                result.errors[field].push(`${field} is required`);
                return;
            }

            if (rule.validator && value) {
                const fieldResult = rule.validator(value);
                result.sanitized[field] = fieldResult.sanitized;
                
                if (!fieldResult.isValid) {
                    result.isValid = false;
                    result.errors[field] = fieldResult.errors;
                }
            } else {
                result.sanitized[field] = value;
            }
        });

        return result;
    }

    /**
     * Get validation error messages as formatted string
     * @param {object} errors - Errors object from validation
     * @returns {string} Formatted error message
     */
    static formatErrors(errors) {
        const messages = [];
        
        Object.keys(errors).forEach(field => {
            const fieldErrors = errors[field];
            if (Array.isArray(fieldErrors)) {
                messages.push(...fieldErrors);
            } else {
                messages.push(fieldErrors);
            }
        });

        return messages.join('\n');
    }

    /**
     * Show validation errors in UI
     * @param {HTMLElement} container - Container to show errors in
     * @param {object} errors - Validation errors
     */
    static showErrors(container, errors) {
        // Clear existing errors
        const existingErrors = container.querySelectorAll('.validation-error');
        existingErrors.forEach(error => error.remove());

        // Show new errors
        Object.keys(errors).forEach(field => {
            const fieldErrors = errors[field];
            const fieldElement = container.querySelector(`[name="${field}"], #${field}`);
            
            if (fieldElement && fieldErrors.length > 0) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'validation-error text-red-500 text-sm mt-1';
                errorDiv.textContent = fieldErrors[0]; // Show first error
                
                fieldElement.parentNode.appendChild(errorDiv);
                fieldElement.classList.add('border-red-500');
            }
        });
    }

    /**
     * Clear validation errors from UI
     * @param {HTMLElement} container - Container to clear errors from
     */
    static clearErrors(container) {
        const errors = container.querySelectorAll('.validation-error');
        errors.forEach(error => error.remove());

        const invalidFields = container.querySelectorAll('.border-red-500');
        invalidFields.forEach(field => field.classList.remove('border-red-500'));
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Validator;
} else {
    window.Validator = Validator;
}
