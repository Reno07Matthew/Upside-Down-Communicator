import { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import { setSoundEnabled } from '../utils/audioPlayer';

const GameContext = createContext(null);

// Constants
const DRAIN_RATE = 1; // 1% per second
const POSSESSION_DURATION = 30; // 30 seconds
const STORAGE_KEY = 'upside_down_state';

// Initial State
const initialState = {
    screen: 'boot', // 'boot' | 'main' | 'possessed' | 'recovery'

    sanity: 100,
    sanityStatus: 'STABLE', // 'STABLE' | 'UNSTABLE' | 'CRITICAL'

    isPossessed: false,
    possessionTimeLeft: 0,

    currentMessage: '',
    isTransmitting: false,
    transmissionProgress: 0,
    messageHistory: [],

    lightOn: false,
    currentChar: '',
    currentSymbol: null,

    settings: {
        soundEnabled: true,
    }
};

// Load saved state from localStorage
function loadSavedState() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            return {
                ...initialState,
                messageHistory: parsed.messageHistory || [],
                settings: { ...initialState.settings, ...parsed.settings },
                sanity: 100, // Always start fresh
            };
        }
    } catch (e) {
        console.error('Failed to load saved state:', e);
    }
    return initialState;
}

// Action Types
const ACTIONS = {
    SET_SCREEN: 'SET_SCREEN',
    SET_SANITY: 'SET_SANITY',
    DRAIN_SANITY: 'DRAIN_SANITY',
    RESET_SANITY: 'RESET_SANITY',
    SET_POSSESSED: 'SET_POSSESSED',
    SET_POSSESSION_TIME: 'SET_POSSESSION_TIME',
    SET_MESSAGE: 'SET_MESSAGE',
    START_TRANSMISSION: 'START_TRANSMISSION',
    UPDATE_TRANSMISSION: 'UPDATE_TRANSMISSION',
    END_TRANSMISSION: 'END_TRANSMISSION',
    ADD_TO_HISTORY: 'ADD_TO_HISTORY',
    SET_LIGHT: 'SET_LIGHT',
    SET_CURRENT_CHAR: 'SET_CURRENT_CHAR',
    TOGGLE_SOUND: 'TOGGLE_SOUND',
};

// Reducer
function gameReducer(state, action) {
    switch (action.type) {
        case ACTIONS.SET_SCREEN:
            return { ...state, screen: action.payload };

        case ACTIONS.SET_SANITY: {
            const sanity = Math.max(0, Math.min(100, action.payload));
            let sanityStatus = 'STABLE';
            if (sanity <= 20) sanityStatus = 'CRITICAL';
            else if (sanity <= 50) sanityStatus = 'UNSTABLE';
            return { ...state, sanity, sanityStatus };
        }

        case ACTIONS.DRAIN_SANITY: {
            const sanity = Math.max(0, state.sanity - DRAIN_RATE);
            let sanityStatus = 'STABLE';
            if (sanity <= 20) sanityStatus = 'CRITICAL';
            else if (sanity <= 50) sanityStatus = 'UNSTABLE';
            return { ...state, sanity, sanityStatus };
        }

        case ACTIONS.RESET_SANITY:
            return { ...state, sanity: 100, sanityStatus: 'STABLE', isPossessed: false };

        case ACTIONS.SET_POSSESSED:
            return {
                ...state,
                isPossessed: action.payload,
                possessionTimeLeft: action.payload ? POSSESSION_DURATION : 0
            };

        case ACTIONS.SET_POSSESSION_TIME:
            return { ...state, possessionTimeLeft: action.payload };

        case ACTIONS.SET_MESSAGE:
            return { ...state, currentMessage: action.payload };

        case ACTIONS.START_TRANSMISSION:
            return {
                ...state,
                isTransmitting: true,
                transmissionProgress: 0,
                currentMessage: ''
            };

        case ACTIONS.UPDATE_TRANSMISSION:
            return {
                ...state,
                transmissionProgress: action.payload.progress,
                currentChar: action.payload.char || state.currentChar,
                currentSymbol: action.payload.symbol || state.currentSymbol,
                lightOn: action.payload.lightOn !== undefined ? action.payload.lightOn : state.lightOn
            };

        case ACTIONS.END_TRANSMISSION:
            return {
                ...state,
                isTransmitting: false,
                transmissionProgress: 0,
                lightOn: false,
                currentChar: '',
                currentSymbol: null
            };

        case ACTIONS.ADD_TO_HISTORY: {
            const entry = {
                text: action.payload.text,
                morse: action.payload.morse,
                time: new Date().toLocaleTimeString('en-US', { hour12: false })
            };
            const history = [entry, ...state.messageHistory].slice(0, 10);
            return { ...state, messageHistory: history };
        }

        case ACTIONS.SET_LIGHT:
            return { ...state, lightOn: action.payload };

        case ACTIONS.SET_CURRENT_CHAR:
            return { ...state, currentChar: action.payload.char, currentSymbol: action.payload.symbol };

        case ACTIONS.TOGGLE_SOUND:
            return {
                ...state,
                settings: { ...state.settings, soundEnabled: !state.settings.soundEnabled }
            };

        default:
            return state;
    }
}

// Provider Component
export function GameProvider({ children }) {
    const [state, dispatch] = useReducer(gameReducer, null, loadSavedState);
    const drainIntervalRef = useRef(null);
    const possessionIntervalRef = useRef(null);

    // Update audio player setting
    useEffect(() => {
        setSoundEnabled(state.settings.soundEnabled);
    }, [state.settings.soundEnabled]);

    // Save to localStorage when relevant state changes
    useEffect(() => {
        const toSave = {
            messageHistory: state.messageHistory,
            settings: state.settings,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    }, [state.messageHistory, state.settings]);

    // Sanity drain logic
    useEffect(() => {
        if (state.screen === 'main' && !state.isPossessed && !state.isTransmitting) {
            drainIntervalRef.current = setInterval(() => {
                dispatch({ type: ACTIONS.DRAIN_SANITY });
            }, 1000);
        } else {
            if (drainIntervalRef.current) {
                clearInterval(drainIntervalRef.current);
                drainIntervalRef.current = null;
            }
        }

        return () => {
            if (drainIntervalRef.current) {
                clearInterval(drainIntervalRef.current);
            }
        };
    }, [state.screen, state.isPossessed, state.isTransmitting]);

    // Trigger possessed mode when sanity reaches 0
    useEffect(() => {
        if (state.sanity <= 0 && !state.isPossessed && state.screen === 'main') {
            dispatch({ type: ACTIONS.SET_POSSESSED, payload: true });
            dispatch({ type: ACTIONS.SET_SCREEN, payload: 'possessed' });
        }
    }, [state.sanity, state.isPossessed, state.screen]);

    // Possession countdown
    useEffect(() => {
        if (state.isPossessed && state.possessionTimeLeft > 0) {
            possessionIntervalRef.current = setInterval(() => {
                dispatch({
                    type: ACTIONS.SET_POSSESSION_TIME,
                    payload: state.possessionTimeLeft - 1
                });
            }, 1000);
        } else if (state.isPossessed && state.possessionTimeLeft <= 0) {
            // Possession ended, go to recovery
            dispatch({ type: ACTIONS.SET_POSSESSED, payload: false });
            dispatch({ type: ACTIONS.SET_SCREEN, payload: 'recovery' });
        }

        return () => {
            if (possessionIntervalRef.current) {
                clearInterval(possessionIntervalRef.current);
            }
        };
    }, [state.isPossessed, state.possessionTimeLeft]);

    // Action creators
    const actions = {
        setScreen: useCallback((screen) => {
            dispatch({ type: ACTIONS.SET_SCREEN, payload: screen });
        }, []),

        setSanity: useCallback((value) => {
            dispatch({ type: ACTIONS.SET_SANITY, payload: value });
        }, []),

        resetSanity: useCallback(() => {
            dispatch({ type: ACTIONS.RESET_SANITY });
        }, []),

        setMessage: useCallback((message) => {
            dispatch({ type: ACTIONS.SET_MESSAGE, payload: message.toUpperCase().slice(0, 50) });
        }, []),

        startTransmission: useCallback(() => {
            dispatch({ type: ACTIONS.START_TRANSMISSION });
        }, []),

        updateTransmission: useCallback((data) => {
            dispatch({ type: ACTIONS.UPDATE_TRANSMISSION, payload: data });
        }, []),

        endTransmission: useCallback(() => {
            dispatch({ type: ACTIONS.END_TRANSMISSION });
        }, []),

        addToHistory: useCallback((text, morse) => {
            dispatch({ type: ACTIONS.ADD_TO_HISTORY, payload: { text, morse } });
        }, []),

        setLight: useCallback((on) => {
            dispatch({ type: ACTIONS.SET_LIGHT, payload: on });
        }, []),

        toggleSound: useCallback(() => {
            dispatch({ type: ACTIONS.TOGGLE_SOUND });
        }, []),
    };

    return (
        <GameContext.Provider value={{ state, actions, dispatch }}>
            {children}
        </GameContext.Provider>
    );
}

// Custom hook to use game context
export function useGame() {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
}

export default GameContext;
