/**
 * EVENTBUS.JS - Event Communication System
 * Manages communication between MVC components
 */

class EventBus {
    constructor() {
        this.events = new Map();
        this.debug = false;
    }

    /**
     * Subscribe to an event
     * @param {string} event - Event name
     * @param {function} callback - Callback function
     * @param {object} context - Optional context for 'this' binding
     * @returns {object} Subscription object with unsubscribe method
     */
    on(event, callback, context = null) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }

        const subscription = {
            callback: context ? callback.bind(context) : callback,
            context,
            id: this.generateId()
        };

        this.events.get(event).push(subscription);

        if (this.debug) {
            console.log(`📡 EventBus: Subscribed to '${event}'`, subscription.id);
        }

        // Return unsubscribe function
        return {
            unsubscribe: () => this.off(event, subscription.id)
        };
    }

    /**
     * Subscribe to an event that will only fire once
     * @param {string} event - Event name
     * @param {function} callback - Callback function
     * @param {object} context - Optional context for 'this' binding
     */
    once(event, callback, context = null) {
        const subscription = this.on(event, (...args) => {
            subscription.unsubscribe();
            callback.apply(context, args);
        });
        return subscription;
    }

    /**
     * Emit an event to all subscribers
     * @param {string} event - Event name
     * @param {any} data - Data to pass to subscribers
     */
    emit(event, data = null) {
        if (!this.events.has(event)) {
            if (this.debug) {
                console.warn(`⚠️ EventBus: No subscribers for event '${event}'`);
            }
            return;
        }

        const subscribers = this.events.get(event);
        
        if (this.debug) {
            console.log(`📡 EventBus: Emitting '${event}' to ${subscribers.length} subscribers`, data);
        }

        // Create a copy of subscribers to avoid issues if list is modified during iteration
        [...subscribers].forEach(subscription => {
            try {
                subscription.callback(data);
            } catch (error) {
                console.error(`❌ EventBus: Error in subscriber for '${event}':`, error);
            }
        });
    }

    /**
     * Unsubscribe from an event
     * @param {string} event - Event name
     * @param {string} subscriptionId - Subscription ID to remove
     */
    off(event, subscriptionId) {
        if (!this.events.has(event)) {
            return;
        }

        const subscribers = this.events.get(event);
        const index = subscribers.findIndex(sub => sub.id === subscriptionId);
        
        if (index !== -1) {
            subscribers.splice(index, 1);
            
            if (this.debug) {
                console.log(`📡 EventBus: Unsubscribed from '${event}'`, subscriptionId);
            }
            
            // Clean up empty event arrays
            if (subscribers.length === 0) {
                this.events.delete(event);
            }
        }
    }

    /**
     * Remove all subscribers for an event
     * @param {string} event - Event name
     */
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
            if (this.debug) {
                console.log(`📡 EventBus: Removed all listeners for '${event}'`);
            }
        } else {
            this.events.clear();
            if (this.debug) {
                console.log(`📡 EventBus: Removed all event listeners`);
            }
        }
    }

    /**
     * Get list of events that have subscribers
     * @returns {Array} List of event names
     */
    getEvents() {
        return Array.from(this.events.keys());
    }

    /**
     * Get number of subscribers for an event
     * @param {string} event - Event name
     * @returns {number} Number of subscribers
     */
    getSubscriberCount(event) {
        return this.events.has(event) ? this.events.get(event).length : 0;
    }

    /**
     * Enable/disable debug logging
     * @param {boolean} enabled - Whether to enable debug mode
     */
    setDebug(enabled) {
        this.debug = enabled;
        console.log(`📡 EventBus: Debug mode ${enabled ? 'enabled' : 'disabled'}`);
    }

    /**
     * Generate unique ID for subscriptions
     * @returns {string} Unique ID
     */
    generateId() {
        return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Get debug information about current subscriptions
     * @returns {object} Debug information
     */
    getDebugInfo() {
        const info = {};
        this.events.forEach((subscribers, event) => {
            info[event] = {
                subscriberCount: subscribers.length,
                subscribers: subscribers.map(sub => ({
                    id: sub.id,
                    hasContext: !!sub.context
                }))
            };
        });
        return info;
    }
}

// Create global event bus instance
const eventBus = new EventBus();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { EventBus, eventBus };
} else {
    window.EventBus = EventBus;
    window.eventBus = eventBus;
}
