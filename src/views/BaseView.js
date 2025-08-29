/**
 * BASEVIEW.JS - Abstract Base View Class
 * Foundation class for all view components
 */

class BaseView {
    constructor(containerId) {
        this.containerId = containerId;
        this.container = document.getElementById(containerId);
        this.isVisible = false;
        this.eventListeners = [];
        this.subscriptions = [];
        
        if (!this.container) {
            throw new Error(`Container element '${containerId}' not found`);
        }

        console.log(`👁️ BaseView: Created view for '${containerId}'`);
    }

    /**
     * Render the view content (must be implemented by subclasses)
     * @param {object} data - Data to render
     */
    render(data = {}) {
        throw new Error(`render() method must be implemented by ${this.constructor.name}`);
    }

    /**
     * Show the view with animation
     * @param {object} data - Data to pass to view
     * @returns {Promise} Resolves when animation completes
     */
    async show(data = {}) {
        if (this.isVisible) {
            return Promise.resolve();
        }

        console.log(`👁️ ${this.constructor.name}: Showing view`);

        // Render content before showing
        this.render(data);

        // Setup event listeners
        this.bindEvents();

        // Show container
        this.container.classList.remove('hidden');
        
        // Small delay for CSS transition
        await this.delay(50);
        
        this.container.classList.add('active');
        this.isVisible = true;

        // Trigger show animation
        await this.animateIn();

        // Emit shown event
        eventBus.emit(`view:${this.containerId}:shown`, data);

        return Promise.resolve();
    }

    /**
     * Hide the view with animation
     * @returns {Promise} Resolves when animation completes
     */
    async hide() {
        if (!this.isVisible) {
            return Promise.resolve();
        }

        console.log(`👁️ ${this.constructor.name}: Hiding view`);

        // Trigger hide animation
        await this.animateOut();

        // Hide container
        this.container.classList.remove('active');
        
        // Wait for transition
        await this.delay(GAME_CONSTANTS.ANIMATIONS.SCREEN_TRANSITION);
        
        this.container.classList.add('hidden');
        this.isVisible = false;

        // Clean up event listeners
        this.unbindEvents();

        // Emit hidden event
        eventBus.emit(`view:${this.containerId}:hidden`);

        return Promise.resolve();
    }

    /**
     * Bind event listeners (override in subclasses)
     */
    bindEvents() {
        // Override in subclasses
    }

    /**
     * Unbind event listeners
     */
    unbindEvents() {
        // Remove DOM event listeners
        this.eventListeners.forEach(({ element, event, handler }) => {
            element.removeEventListener(event, handler);
        });
        this.eventListeners = [];

        // Unsubscribe from EventBus events
        this.subscriptions.forEach(subscription => {
            subscription.unsubscribe();
        });
        this.subscriptions = [];

        console.log(`👁️ ${this.constructor.name}: Unbound all events`);
    }

    /**
     * Add event listener with automatic cleanup
     * @param {HTMLElement} element - Element to add listener to
     * @param {string} event - Event type
     * @param {function} handler - Event handler
     */
    addEventListener(element, event, handler) {
        element.addEventListener(event, handler);
        this.eventListeners.push({ element, event, handler });
    }

    /**
     * Subscribe to EventBus events with automatic cleanup
     * @param {string} event - Event name
     * @param {function} callback - Callback function
     */
    subscribe(event, callback) {
        const subscription = eventBus.on(event, callback, this);
        this.subscriptions.push(subscription);
        return subscription;
    }

    /**
     * Animation for showing view (override in subclasses)
     * @returns {Promise} Resolves when animation completes
     */
    async animateIn() {
        // Default fade-in animation
        return this.delay(GAME_CONSTANTS.ANIMATIONS.NORMAL);
    }

    /**
     * Animation for hiding view (override in subclasses)
     * @returns {Promise} Resolves when animation completes
     */
    async animateOut() {
        // Default fade-out animation
        return this.delay(GAME_CONSTANTS.ANIMATIONS.NORMAL);
    }

    /**
     * Update view content (for dynamic updates)
     * @param {object} data - Updated data
     */
    update(data = {}) {
        // Override in subclasses for dynamic updates
        console.log(`👁️ ${this.constructor.name}: Update called`, data);
    }

    /**
     * Destroy the view and clean up resources
     */
    destroy() {
        console.log(`👁️ ${this.constructor.name}: Destroying view`);
        
        this.unbindEvents();
        this.isVisible = false;
        
        // Clear container content
        if (this.container) {
            this.container.innerHTML = '';
        }
    }

    // Helper Methods

    /**
     * Create DOM element with classes and content
     * @param {string} tag - HTML tag name
     * @param {string|Array} className - CSS class name(s)
     * @param {string} content - Inner content
     * @returns {HTMLElement} Created element
     */
    createElement(tag, className = '', content = '') {
        const element = document.createElement(tag);
        
        if (className) {
            if (Array.isArray(className)) {
                element.classList.add(...className);
            } else {
                element.className = className;
            }
        }
        
        if (content) {
            element.innerHTML = content;
        }
        
        return element;
    }

    /**
     * Create button element with click handler
     * @param {string} text - Button text
     * @param {string|Array} className - CSS class name(s)
     * @param {function} onClick - Click handler
     * @returns {HTMLElement} Created button
     */
    createButton(text, className = '', onClick = null) {
        const button = this.createElement('button', className, text);
        
        if (onClick) {
            this.addEventListener(button, 'click', onClick);
        }
        
        return button;
    }

    /**
     * Update element content by ID
     * @param {string} elementId - Element ID
     * @param {string} content - New content
     */
    updateElement(elementId, content) {
        const element = this.container.querySelector(`#${elementId}`);
        if (element) {
            element.innerHTML = content;
        } else {
            console.warn(`⚠️ ${this.constructor.name}: Element '${elementId}' not found`);
        }
    }

    /**
     * Find element within view container
     * @param {string} selector - CSS selector
     * @returns {HTMLElement} Found element or null
     */
    findElement(selector) {
        return this.container.querySelector(selector);
    }

    /**
     * Find all elements within view container
     * @param {string} selector - CSS selector
     * @returns {NodeList} Found elements
     */
    findElements(selector) {
        return this.container.querySelectorAll(selector);
    }

    /**
     * Add CSS class to container
     * @param {string} className - Class to add
     */
    addClass(className) {
        this.container.classList.add(className);
    }

    /**
     * Remove CSS class from container
     * @param {string} className - Class to remove
     */
    removeClass(className) {
        this.container.classList.remove(className);
    }

    /**
     * Toggle CSS class on container
     * @param {string} className - Class to toggle
     */
    toggleClass(className) {
        this.container.classList.toggle(className);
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
     * Animate element with CSS class
     * @param {HTMLElement} element - Element to animate
     * @param {string} animationClass - CSS animation class
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    async animateElement(element, animationClass, duration = GAME_CONSTANTS.ANIMATIONS.NORMAL) {
        return new Promise(resolve => {
            element.classList.add(animationClass);
            
            setTimeout(() => {
                element.classList.remove(animationClass);
                resolve();
            }, duration);
        });
    }

    /**
     * Show loading state
     */
    showLoading() {
        this.addClass('loading');
    }

    /**
     * Hide loading state
     */
    hideLoading() {
        this.removeClass('loading');
    }

    /**
     * Get view state information
     * @returns {object} View state
     */
    getState() {
        return {
            containerId: this.containerId,
            isVisible: this.isVisible,
            eventListeners: this.eventListeners.length,
            subscriptions: this.subscriptions.length
        };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BaseView;
} else {
    window.BaseView = BaseView;
}
