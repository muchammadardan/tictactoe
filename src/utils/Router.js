/**
 * ROUTER.JS - Screen Navigation System
 * Manages navigation between different screens in the application
 */

class Router {
    constructor() {
        this.currentScreen = null;
        this.previousScreen = null;
        this.screens = new Map();
        this.history = [];
        this.maxHistorySize = 10;
        
        // Initialize with loading screen
        this.currentScreen = GAME_CONSTANTS.SCREENS.LOADING;
    }

    /**
     * Register a screen with the router
     * @param {string} screenName - Screen identifier
     * @param {HTMLElement} screenElement - DOM element for the screen
     */
    registerScreen(screenName, screenElement) {
        this.screens.set(screenName, {
            element: screenElement,
            isActive: false
        });
        
        console.log(`🧭 Router: Registered screen '${screenName}'`);
    }

    /**
     * Navigate to a specific screen
     * @param {string} screenName - Target screen name
     * @param {object} data - Optional data to pass to the screen
     * @param {boolean} addToHistory - Whether to add to navigation history
     * @returns {Promise} Resolves when navigation is complete
     */
    async navigateTo(screenName, data = {}, addToHistory = true) {
        if (!this.screens.has(screenName)) {
            console.error(`❌ Router: Screen '${screenName}' not found`);
            return Promise.reject(new Error(`Screen not found: ${screenName}`));
        }

        // Don't navigate to same screen
        if (this.currentScreen === screenName) {
            console.log(`🧭 Router: Already on screen '${screenName}'`);
            return Promise.resolve();
        }

        const previousScreen = this.currentScreen;
        
        try {
            // Add to history
            if (addToHistory && previousScreen) {
                this.addToHistory(previousScreen);
            }

            // Emit navigation start event
            eventBus.emit(GAME_CONSTANTS.EVENTS.SCREEN_CHANGED, {
                from: previousScreen,
                to: screenName,
                data: data
            });

            // Hide current screen
            if (previousScreen) {
                await this.hideScreen(previousScreen);
            }

            // Show new screen
            await this.showScreen(screenName, data);

            // Update current screen
            this.previousScreen = previousScreen;
            this.currentScreen = screenName;

            console.log(`🧭 Router: Navigated from '${previousScreen}' to '${screenName}'`);
            
            return Promise.resolve();
            
        } catch (error) {
            console.error(`❌ Router: Navigation failed:`, error);
            return Promise.reject(error);
        }
    }

    /**
     * Navigate back to previous screen
     * @returns {Promise} Resolves when navigation is complete
     */
    async goBack() {
        if (this.history.length === 0) {
            console.warn(`⚠️ Router: No history to go back to`);
            return Promise.resolve();
        }

        const previousScreen = this.history.pop();
        return this.navigateTo(previousScreen, {}, false);
    }

    /**
     * Show a screen with animation
     * @param {string} screenName - Screen to show
     * @param {object} data - Data to pass to screen
     */
    async showScreen(screenName, data = {}) {
        const screenData = this.screens.get(screenName);
        if (!screenData) return;

        const element = screenData.element;
        
        // Remove hidden class and add active class
        element.classList.remove('hidden');
        
        // Small delay to ensure CSS transition works
        await this.delay(50);
        
        element.classList.add('active');
        screenData.isActive = true;

        // Emit screen shown event
        eventBus.emit(`screen:${screenName}:shown`, data);
        
        // Wait for transition to complete
        await this.delay(GAME_CONSTANTS.ANIMATIONS.SCREEN_TRANSITION);
    }

    /**
     * Hide a screen with animation
     * @param {string} screenName - Screen to hide
     */
    async hideScreen(screenName) {
        const screenData = this.screens.get(screenName);
        if (!screenData) return;

        const element = screenData.element;
        
        // Remove active class
        element.classList.remove('active');
        screenData.isActive = false;

        // Emit screen hidden event
        eventBus.emit(`screen:${screenName}:hidden`);
        
        // Wait for transition to complete
        await this.delay(GAME_CONSTANTS.ANIMATIONS.SCREEN_TRANSITION);
        
        // Add hidden class
        element.classList.add('hidden');
    }

    /**
     * Get current active screen
     * @returns {string} Current screen name
     */
    getCurrentScreen() {
        return this.currentScreen;
    }

    /**
     * Get previous screen
     * @returns {string} Previous screen name
     */
    getPreviousScreen() {
        return this.previousScreen;
    }

    /**
     * Check if a screen is currently active
     * @param {string} screenName - Screen to check
     * @returns {boolean} Whether screen is active
     */
    isScreenActive(screenName) {
        const screenData = this.screens.get(screenName);
        return screenData ? screenData.isActive : false;
    }

    /**
     * Add screen to navigation history
     * @param {string} screenName - Screen to add to history
     */
    addToHistory(screenName) {
        this.history.push(screenName);
        
        // Limit history size
        if (this.history.length > this.maxHistorySize) {
            this.history.shift();
        }
    }

    /**
     * Get navigation history
     * @returns {Array} Navigation history
     */
    getHistory() {
        return [...this.history];
    }

    /**
     * Clear navigation history
     */
    clearHistory() {
        this.history = [];
        console.log(`🧭 Router: History cleared`);
    }

    /**
     * Initialize router with screen elements
     */
    initialize() {
        // Register all screens from DOM
        Object.values(GAME_CONSTANTS.SCREENS).forEach(screenId => {
            const element = document.getElementById(screenId);
            if (element) {
                this.registerScreen(screenId, element);
            } else {
                console.warn(`⚠️ Router: Screen element '${screenId}' not found in DOM`);
            }
        });

        console.log(`🧭 Router: Initialized with ${this.screens.size} screens`);
    }

    /**
     * Utility delay function
     * @param {number} ms - Milliseconds to delay
     * @returns {Promise} Resolves after delay
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Get router debug information
     * @returns {object} Debug information
     */
    getDebugInfo() {
        return {
            currentScreen: this.currentScreen,
            previousScreen: this.previousScreen,
            registeredScreens: Array.from(this.screens.keys()),
            history: this.history,
            activeScreens: Array.from(this.screens.entries())
                .filter(([name, data]) => data.isActive)
                .map(([name]) => name)
        };
    }
}

// Create global router instance
const router = new Router();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Router, router };
} else {
    window.Router = Router;
    window.router = router;
}
