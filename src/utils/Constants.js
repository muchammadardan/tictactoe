/**
 * CONSTANTS.JS - Game Configuration and Constants
 * Central location for all game constants and configuration
 */

const GAME_CONSTANTS = {
    // Game Settings
    BOARD_SIZE: 9,
    WINNING_PATTERNS: [
        [0, 1, 2], // Top row
        [3, 4, 5], // Middle row
        [6, 7, 8], // Bottom row
        [0, 3, 6], // Left column
        [1, 4, 7], // Middle column
        [2, 5, 8], // Right column
        [0, 4, 8], // Diagonal top-left to bottom-right
        [2, 4, 6]  // Diagonal top-right to bottom-left
    ],
    
    // Player Settings
    PLAYER_SYMBOLS: {
        X: 'X',
        O: 'O'
    },
    
    PLAYER_COLORS: {
        X: '#EF4444', // Red
        O: '#3B82F6'  // Blue
    },
    
    // Game Modes
    GAME_MODES: {
        QUICK: 'quick',
        TOURNAMENT: 'tournament',
        COMPUTER: 'computer'
    },
    
    // Game States
    GAME_STATUS: {
        PLAYING: 'playing',
        WON: 'won',
        DRAW: 'draw',
        PAUSED: 'paused'
    },
    
    // Tournament Settings
    TOURNAMENT: {
        MIN_ROUNDS: 1,
        MAX_ROUNDS: 10,
        DEFAULT_ROUNDS: 5
    },
    
    // AI Difficulty Levels
    AI_DIFFICULTY: {
        EASY: 'easy',
        MEDIUM: 'medium',
        HARD: 'hard'
    },
    
    AI_PERSONALITIES: {
        easy: {
            name: 'Casual Casey',
            description: 'Just here for fun, makes random moves',
            taunt: 'Good luck! 😊',
            moveDelay: 1000
        },
        medium: {
            name: 'Strategic Sam',
            description: 'Thinks ahead but not perfect',
            taunt: 'Let me think... 🤔',
            moveDelay: 1500
        },
        hard: {
            name: 'Master Mind',
            description: 'Calculates every possible move',
            taunt: 'Prepare to lose! 😈',
            moveDelay: 2000
        }
    },
    
    // Screen Names
    SCREENS: {
        LOADING: 'loading-screen',
        MAIN_MENU: 'main-menu-screen',
        PLAYER_SETUP: 'player-setup-screen',
        COMPUTER_SETUP: 'computer-setup-screen',
        GAME_BOARD: 'game-board-screen'
    },
    
    // Popup Names
    POPUPS: {
        WIN: 'win-popup',
        DRAW: 'draw-popup',
        TOURNAMENT_COMPLETE: 'tournament-complete-popup'
    },
    
    // Animation Durations (ms)
    ANIMATIONS: {
        FAST: 150,
        NORMAL: 300,
        SLOW: 500,
        MOVE_HIGHLIGHT: 400,
        WIN_CELEBRATION: 1000,
        SCREEN_TRANSITION: 350
    },
    
    // Storage Keys
    STORAGE_KEYS: {
        GAME_STATE: 'tictactoe_game_state',
        PLAYER_STATS: 'tictactoe_player_stats',
        TOURNAMENT_STATE: 'tictactoe_tournament',
        APP_SETTINGS: 'tictactoe_settings',
        LAST_PLAYERS: 'tictactoe_last_players'
    },
    
    // Validation Rules
    VALIDATION: {
        PLAYER_NAME: {
            MIN_LENGTH: 1,
            MAX_LENGTH: 20,
            PATTERN: /^[a-zA-Z0-9\s\-_]+$/,
            DEFAULT_NAMES: ['Player 1', 'Player 2']
        }
    },
    
    // Event Names
    EVENTS: {
        // App Events
        APP_INITIALIZED: 'app:initialized',
        SCREEN_CHANGED: 'app:screen-changed',
        
        // Game Events
        GAME_STARTED: 'game:started',
        GAME_ENDED: 'game:ended',
        MOVE_MADE: 'game:move-made',
        TURN_CHANGED: 'game:turn-changed',
        
        // Tournament Events
        TOURNAMENT_STARTED: 'tournament:started',
        TOURNAMENT_ROUND_COMPLETE: 'tournament:round-complete',
        TOURNAMENT_COMPLETE: 'tournament:complete',
        
        // Player Events
        PLAYER_SCORE_UPDATED: 'player:score-updated',
        PLAYER_CREATED: 'player:created',
        
        // UI Events
        POPUP_SHOWN: 'ui:popup-shown',
        POPUP_HIDDEN: 'ui:popup-hidden',
        ANIMATION_COMPLETE: 'ui:animation-complete'
    },
    
    // Error Messages
    ERRORS: {
        INVALID_MOVE: 'Invalid move! Cell is already occupied.',
        GAME_NOT_ACTIVE: 'Game is not currently active.',
        INVALID_PLAYER_NAME: 'Player name must be 1-20 characters and contain only letters, numbers, spaces, hyphens, and underscores.',
        STORAGE_ERROR: 'Error saving/loading game data.',
        AI_ERROR: 'AI opponent encountered an error.'
    },
    
    // Success Messages
    MESSAGES: {
        GAME_SAVED: 'Game progress saved!',
        STATS_RESET: 'Statistics have been reset.',
        TOURNAMENT_STARTED: 'Tournament started! Good luck!',
        GAME_LOADED: 'Previous game loaded successfully.'
    }
};

// Freeze the constants to prevent modification
Object.freeze(GAME_CONSTANTS);

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = GAME_CONSTANTS;
} else {
    window.GAME_CONSTANTS = GAME_CONSTANTS;
}
