/**
 * ANIMATOR.JS - Animation Utility Functions
 * Helper functions for managing animations throughout the app
 */

class Animator {
    /**
     * Animate element with CSS class
     * @param {HTMLElement} element - Element to animate
     * @param {string} animationClass - CSS animation class
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async animateWithClass(element, animationClass, duration = GAME_CONSTANTS.ANIMATIONS.NORMAL) {
        return new Promise(resolve => {
            element.classList.add(animationClass);
            
            setTimeout(() => {
                element.classList.remove(animationClass);
                resolve();
            }, duration);
        });
    }

    /**
     * Fade in element
     * @param {HTMLElement} element - Element to fade in
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async fadeIn(element, duration = GAME_CONSTANTS.ANIMATIONS.NORMAL) {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ease-out`;
        
        // Force reflow
        element.offsetHeight;
        
        element.style.opacity = '1';
        
        return new Promise(resolve => {
            setTimeout(resolve, duration);
        });
    }

    /**
     * Fade out element
     * @param {HTMLElement} element - Element to fade out
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async fadeOut(element, duration = GAME_CONSTANTS.ANIMATIONS.NORMAL) {
        element.style.transition = `opacity ${duration}ms ease-out`;
        element.style.opacity = '0';
        
        return new Promise(resolve => {
            setTimeout(resolve, duration);
        });
    }

    /**
     * Slide element in from direction
     * @param {HTMLElement} element - Element to slide
     * @param {string} direction - Direction ('up', 'down', 'left', 'right')
     * @param {number} distance - Distance to slide in pixels
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async slideIn(element, direction = 'up', distance = 20, duration = GAME_CONSTANTS.ANIMATIONS.NORMAL) {
        const transforms = {
            up: `translateY(${distance}px)`,
            down: `translateY(-${distance}px)`,
            left: `translateX(${distance}px)`,
            right: `translateX(-${distance}px)`
        };

        element.style.transform = transforms[direction];
        element.style.opacity = '0';
        element.style.transition = `all ${duration}ms ease-out`;
        
        // Force reflow
        element.offsetHeight;
        
        element.style.transform = 'translate(0, 0)';
        element.style.opacity = '1';
        
        return new Promise(resolve => {
            setTimeout(() => {
                element.style.transform = '';
                element.style.transition = '';
                resolve();
            }, duration);
        });
    }

    /**
     * Scale element animation
     * @param {HTMLElement} element - Element to scale
     * @param {number} fromScale - Starting scale
     * @param {number} toScale - Ending scale
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async scale(element, fromScale = 0.8, toScale = 1, duration = GAME_CONSTANTS.ANIMATIONS.NORMAL) {
        element.style.transform = `scale(${fromScale})`;
        element.style.transition = `transform ${duration}ms cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
        
        // Force reflow
        element.offsetHeight;
        
        element.style.transform = `scale(${toScale})`;
        
        return new Promise(resolve => {
            setTimeout(() => {
                element.style.transform = '';
                element.style.transition = '';
                resolve();
            }, duration);
        });
    }

    /**
     * Bounce animation
     * @param {HTMLElement} element - Element to bounce
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async bounce(element, duration = 600) {
        return this.animateWithClass(element, 'animate-bounce', duration);
    }

    /**
     * Shake animation for errors
     * @param {HTMLElement} element - Element to shake
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async shake(element, duration = 400) {
        return this.animateWithClass(element, 'animate-shake', duration);
    }

    /**
     * Pulse animation
     * @param {HTMLElement} element - Element to pulse
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async pulse(element, duration = 800) {
        return this.animateWithClass(element, 'animate-pulse', duration);
    }

    /**
     * Wiggle animation
     * @param {HTMLElement} element - Element to wiggle
     * @param {number} duration - Animation duration in ms
     * @returns {Promise} Resolves when animation completes
     */
    static async wiggle(element, duration = 800) {
        return this.animateWithClass(element, 'animate-wiggle', duration);
    }

    /**
     * Staggered animation for multiple elements
     * @param {Array} elements - Array of elements to animate
     * @param {function} animationFn - Animation function to apply
     * @param {number} staggerDelay - Delay between elements in ms
     * @returns {Promise} Resolves when all animations complete
     */
    static async staggeredAnimation(elements, animationFn, staggerDelay = 100) {
        const promises = elements.map((element, index) => {
            return new Promise(resolve => {
                setTimeout(async () => {
                    await animationFn(element);
                    resolve();
                }, index * staggerDelay);
            });
        });

        return Promise.all(promises);
    }

    /**
     * Create confetti particles with enhanced effects
     * @param {HTMLElement} container - Container to add confetti to
     * @param {number} count - Number of particles
     * @param {Array} colors - Array of colors for particles
     * @param {object} options - Animation options
     */
    static createConfetti(container, count = 15, colors = ['#FF6B6B', '#4ECDC4', '#FFE259', '#A8EDEA'], options = {}) {
        const {
            spread = 100,
            gravity = 0.8,
            wind = 0.1,
            shapes = ['circle', 'square'],
            sizes = { min: 5, max: 15 },
            duration = 3000,
            stagger = 50
        } = options;

        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.className = 'confetti-particle';
                
                const size = Math.random() * (sizes.max - sizes.min) + sizes.min;
                const shape = shapes[Math.floor(Math.random() * shapes.length)];
                const color = colors[Math.floor(Math.random() * colors.length)];
                const angle = (Math.random() - 0.5) * spread;
                const velocity = Math.random() * 15 + 10;
                
                particle.style.cssText = `
                    position: fixed;
                    width: ${size}px;
                    height: ${size}px;
                    background: ${color};
                    left: ${Math.random() * 100}vw;
                    top: -20px;
                    border-radius: ${shape === 'circle' ? '50%' : '0'};
                    pointer-events: none;
                    z-index: 10000;
                    animation: confetti-fall-enhanced ${Math.random() * 2 + 2}s ease-out forwards;
                    --angle: ${angle}deg;
                    --velocity: ${velocity}px;
                    --gravity: ${gravity};
                    --wind: ${wind};
                `;
                
                // Add to body for global effect
                document.body.appendChild(particle);
                
                setTimeout(() => {
                    particle.remove();
                }, duration);
            }, i * stagger);
        }
    }

    /**
     * Create fireworks explosion
     * @param {number} x - X position (percentage)
     * @param {number} y - Y position (percentage)
     * @param {Array} colors - Firework colors
     * @param {number} particleCount - Number of particles per explosion
     */
    static createFireworks(x = 50, y = 30, colors = ['#FFE259', '#FF6B6B', '#4ECDC4'], particleCount = 20) {
        const container = document.body;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework-particle';
            
            const angle = (i / particleCount) * 360;
            const velocity = Math.random() * 100 + 50;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particle.style.cssText = `
                position: fixed;
                width: 4px;
                height: 4px;
                background: ${color};
                left: ${x}%;
                top: ${y}%;
                border-radius: 50%;
                pointer-events: none;
                z-index: 10000;
                animation: firework-burst 1.5s ease-out forwards;
                --angle: ${angle}deg;
                --velocity: ${velocity}px;
                box-shadow: 0 0 6px ${color};
            `;
            
            container.appendChild(particle);
            
            setTimeout(() => particle.remove(), 1500);
        }
    }

    /**
     * Create sparkle effect
     * @param {HTMLElement} element - Element to sparkle around
     * @param {number} count - Number of sparkles
     * @param {number} duration - Duration of effect
     */
    static createSparkles(element, count = 10, duration = 2000) {
        const rect = element.getBoundingClientRect();
        
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'sparkle-particle';
                
                const x = rect.left + Math.random() * rect.width;
                const y = rect.top + Math.random() * rect.height;
                
                sparkle.style.cssText = `
                    position: fixed;
                    width: 6px;
                    height: 6px;
                    background: #FFE259;
                    left: ${x}px;
                    top: ${y}px;
                    border-radius: 50%;
                    pointer-events: none;
                    z-index: 1000;
                    animation: sparkle-twinkle 1s ease-out forwards;
                    box-shadow: 0 0 10px #FFE259;
                `;
                
                document.body.appendChild(sparkle);
                
                setTimeout(() => sparkle.remove(), 1000);
            }, i * 100);
        }
    }

    /**
     * Highlight winning pattern on game board
     * @param {Array} pattern - Array of winning cell indices
     * @param {string} className - CSS class to apply
     * @param {number} duration - Animation duration in ms
     */
    static highlightWinningPattern(pattern, className = 'winning-cell', duration = 1000) {
        pattern.forEach((cellIndex, i) => {
            setTimeout(() => {
                const cell = document.querySelector(`[data-cell-index="${cellIndex}"]`);
                if (cell) {
                    cell.classList.add(className);
                }
            }, i * 150);
        });

        // Remove highlighting after duration
        setTimeout(() => {
            pattern.forEach(cellIndex => {
                const cell = document.querySelector(`[data-cell-index="${cellIndex}"]`);
                if (cell) {
                    cell.classList.remove(className);
                }
            });
        }, duration);
    }

    /**
     * Typewriter effect for text
     * @param {HTMLElement} element - Element to type into
     * @param {string} text - Text to type
     * @param {number} speed - Typing speed in ms per character
     * @returns {Promise} Resolves when typing completes
     */
    static async typeWriter(element, text, speed = 50) {
        element.textContent = '';
        
        for (let i = 0; i < text.length; i++) {
            element.textContent += text.charAt(i);
            await new Promise(resolve => setTimeout(resolve, speed));
        }
    }

    /**
     * Create ripple effect on button click
     * @param {HTMLElement} button - Button element
     * @param {Event} event - Click event
     */
    static createRipple(button, event) {
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;
        
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.6);
            transform: scale(0);
            animation: ripple 0.4s ease-out;
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            pointer-events: none;
        `;
        
        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 400);
    }

    /**
     * Create screen transition effect
     * @param {HTMLElement} outElement - Element transitioning out
     * @param {HTMLElement} inElement - Element transitioning in
     * @param {string} direction - Transition direction ('slide-left', 'slide-right', 'fade', 'scale')
     * @param {number} duration - Transition duration
     */
    static async createScreenTransition(outElement, inElement, direction = 'fade', duration = 500) {
        const transitions = {
            'slide-left': {
                out: { transform: 'translateX(-100%)', opacity: '0' },
                in: { transform: 'translateX(0)', opacity: '1', initial: 'translateX(100%)' }
            },
            'slide-right': {
                out: { transform: 'translateX(100%)', opacity: '0' },
                in: { transform: 'translateX(0)', opacity: '1', initial: 'translateX(-100%)' }
            },
            'fade': {
                out: { opacity: '0' },
                in: { opacity: '1', initial: 'opacity: 0' }
            },
            'scale': {
                out: { transform: 'scale(0.8)', opacity: '0' },
                in: { transform: 'scale(1)', opacity: '1', initial: 'scale(1.2)' }
            }
        };

        const transition = transitions[direction] || transitions.fade;

        // Animate out
        if (outElement) {
            outElement.style.transition = `all ${duration}ms ease-out`;
            Object.assign(outElement.style, transition.out);
            await this.delay(duration);
        }

        // Animate in
        if (inElement) {
            inElement.style.cssText += transition.in.initial;
            inElement.style.transition = `all ${duration}ms ease-out`;
            
            await this.delay(50);
            Object.assign(inElement.style, transition.in);
            await this.delay(duration);
        }
    }

    /**
     * Create particle burst effect
     * @param {HTMLElement} element - Source element
     * @param {object} options - Burst options
     */
    static createParticleBurst(element, options = {}) {
        const {
            count = 15,
            colors = ['#FFE259', '#FF6B6B', '#4ECDC4'],
            size = 4,
            velocity = 50,
            spread = 360
        } = options;

        const rect = element.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.className = 'burst-particle';
            
            const angle = (i / count) * spread + Math.random() * 30 - 15;
            const particleVelocity = velocity + Math.random() * 30 - 15;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particle.style.cssText = `
                position: fixed;
                width: ${size}px;
                height: ${size}px;
                background: ${color};
                left: ${centerX}px;
                top: ${centerY}px;
                border-radius: 50%;
                pointer-events: none;
                z-index: 1000;
                animation: particle-burst 0.8s ease-out forwards;
                --angle: ${angle}deg;
                --velocity: ${particleVelocity}px;
                box-shadow: 0 0 4px ${color};
            `;
            
            document.body.appendChild(particle);
            
            setTimeout(() => particle.remove(), 800);
        }
    }

    /**
     * Create morphing text effect
     * @param {HTMLElement} element - Text element
     * @param {Array} texts - Array of texts to morph through
     * @param {number} interval - Time between morphs in ms
     * @param {number} cycles - Number of complete cycles
     */
    static async createMorphingText(element, texts, interval = 1000, cycles = 1) {
        const originalText = element.textContent;
        
        for (let cycle = 0; cycle < cycles; cycle++) {
            for (let i = 0; i < texts.length; i++) {
                // Fade out
                element.style.transition = 'opacity 0.2s ease-out';
                element.style.opacity = '0';
                
                await this.delay(200);
                
                // Change text
                element.textContent = texts[i];
                
                // Fade in
                element.style.opacity = '1';
                
                await this.delay(interval - 200);
            }
        }
        
        // Return to original text
        element.style.opacity = '0';
        await this.delay(200);
        element.textContent = originalText;
        element.style.opacity = '1';
    }

    /**
     * Create wave animation across elements
     * @param {Array} elements - Elements to animate
     * @param {string} animationClass - CSS animation class
     * @param {number} stagger - Delay between elements
     * @param {number} duration - Animation duration per element
     */
    static async createWaveAnimation(elements, animationClass, stagger = 100, duration = 500) {
        const promises = elements.map((element, index) => {
            return new Promise(resolve => {
                setTimeout(() => {
                    element.classList.add(animationClass);
                    
                    setTimeout(() => {
                        element.classList.remove(animationClass);
                        resolve();
                    }, duration);
                }, index * stagger);
            });
        });

        return Promise.all(promises);
    }

    /**
     * Create loading shimmer effect
     * @param {HTMLElement} element - Element to apply shimmer to
     * @param {number} duration - Duration of shimmer effect
     */
    static createShimmer(element, duration = 2000) {
        element.classList.add('shimmer-effect');
        
        setTimeout(() => {
            element.classList.remove('shimmer-effect');
        }, duration);
    }

    /**
     * Create number counting animation
     * @param {HTMLElement} element - Element containing number
     * @param {number} startValue - Starting number
     * @param {number} endValue - Ending number
     * @param {number} duration - Animation duration in ms
     */
    static async animateNumber(element, startValue, endValue, duration = 1000) {
        const difference = endValue - startValue;
        const increment = difference / (duration / 16); // 60fps
        let currentValue = startValue;
        
        return new Promise(resolve => {
            const updateNumber = () => {
                currentValue += increment;
                
                if ((increment > 0 && currentValue >= endValue) || 
                    (increment < 0 && currentValue <= endValue)) {
                    element.textContent = Math.round(endValue);
                    resolve();
                    return;
                }
                
                element.textContent = Math.round(currentValue);
                requestAnimationFrame(updateNumber);
            };
            
            updateNumber();
        });
    }

    /**
     * Create elastic bounce effect
     * @param {HTMLElement} element - Element to bounce
     * @param {number} intensity - Bounce intensity (0-1)
     * @param {number} duration - Total duration
     */
    static async elasticBounce(element, intensity = 0.3, duration = 600) {
        const keyframes = [
            { transform: 'scale(1)', offset: 0 },
            { transform: `scale(${1 + intensity})`, offset: 0.3 },
            { transform: `scale(${1 - intensity * 0.3})`, offset: 0.6 },
            { transform: `scale(${1 + intensity * 0.1})`, offset: 0.8 },
            { transform: 'scale(1)', offset: 1 }
        ];

        const animation = element.animate(keyframes, {
            duration,
            easing: 'ease-out'
        });

        return animation.finished;
    }

    /**
     * Create magnetic attract effect
     * @param {HTMLElement} source - Source element
     * @param {HTMLElement} target - Target element
     * @param {number} duration - Animation duration
     */
    static async magneticAttract(source, target, duration = 800) {
        const sourceRect = source.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        
        const deltaX = targetRect.left - sourceRect.left;
        const deltaY = targetRect.top - sourceRect.top;
        
        const keyframes = [
            { transform: 'translate(0, 0) scale(1)', offset: 0 },
            { transform: `translate(${deltaX * 0.3}px, ${deltaY * 0.3}px) scale(1.1)`, offset: 0.4 },
            { transform: `translate(${deltaX * 0.8}px, ${deltaY * 0.8}px) scale(0.9)`, offset: 0.8 },
            { transform: `translate(${deltaX}px, ${deltaY}px) scale(1)`, offset: 1 }
        ];

        const animation = source.animate(keyframes, {
            duration,
            easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
        });

        return animation.finished;
    }

    /**
     * Create breathing animation for elements
     * @param {HTMLElement} element - Element to animate
     * @param {number} intensity - Breathing intensity
     * @param {number} speed - Breathing speed
     */
    static startBreathing(element, intensity = 0.05, speed = 2000) {
        element.style.animation = `breathing ${speed}ms ease-in-out infinite`;
        element.style.setProperty('--breathing-intensity', intensity);
        
        return {
            stop: () => {
                element.style.animation = '';
                element.style.removeProperty('--breathing-intensity');
            }
        };
    }

    /**
     * Create floating animation
     * @param {HTMLElement} element - Element to float
     * @param {number} distance - Float distance in pixels
     * @param {number} duration - Float cycle duration
     */
    static startFloating(element, distance = 10, duration = 3000) {
        element.style.animation = `floating ${duration}ms ease-in-out infinite`;
        element.style.setProperty('--float-distance', `${distance}px`);
        
        return {
            stop: () => {
                element.style.animation = '';
                element.style.removeProperty('--float-distance');
            }
        };
    }

    /**
     * Utility delay function
     * @param {number} ms - Milliseconds to delay
     * @returns {Promise} Resolves after delay
     */
    static delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Animator;
} else {
    window.Animator = Animator;
}
