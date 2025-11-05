import { createContext, useContext, useReducer, useEffect } from 'react';

const AuthContext = createContext();

const initialState = {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    loading: true,
    error: null
};

const authReducer = (state, action) => {
    switch (action.type) {
        case 'USER_LOADED':
            return {
                ...state,
                isAuthenticated: true,
                loading: false,
                user: action.payload,
                error: null
            };
        case 'LOGIN_SUCCESS':
        case 'REGISTER_SUCCESS':
            localStorage.setItem('token', action.payload.token);
            localStorage.setItem('user', JSON.stringify(action.payload.user));
            return {
                ...state,
                token: action.payload.token,
                user: action.payload.user,
                isAuthenticated: true,
                loading: false,
                error: null
            };
        case 'AUTH_ERROR':
        case 'LOGIN_FAIL':
        case 'REGISTER_FAIL':
        case 'LOGOUT':
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            return {
                ...state,
                token: null,
                user: null,
                isAuthenticated: false,
                loading: false,
                error: action.payload
            };
        case 'CLEAR_ERRORS':
            return {
                ...state,
                error: null
            };
        case 'SET_LOADING':
            return {
                ...state,
                loading: action.payload
            };
        default:
            return state;
    }
};

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(authReducer, initialState);

    // Load user
    const loadUser = async () => {
        if (localStorage.token) {
            try {
                const res = await fetch('/api/v1/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${localStorage.token}`
                    }
                });
                const data = await res.json();

                if (data.success) {
                    dispatch({
                        type: 'USER_LOADED',
                        payload: data.user
                    });
                } else {
                    dispatch({ type: 'AUTH_ERROR', payload: data.message });
                }
            } catch (err) {
                dispatch({ type: 'AUTH_ERROR', payload: 'Failed to load user' });
            }
        } else {
            dispatch({ type: 'AUTH_ERROR', payload: null });
        }
    };

    // Register user
    const register = async (formData) => {
        console.log('AuthContext register called with:', formData);
        dispatch({ type: 'SET_LOADING', payload: true });

        try {
            console.log('Making fetch request to /api/v1/auth/register');
            const res = await fetch('/api/v1/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            console.log('Response received:', res.status, res.statusText);
            const data = await res.json();
            console.log('Response data:', data);

            if (data.success) {
                console.log('Registration successful!');
                console.log('Dispatching REGISTER_SUCCESS with payload:', data);
                dispatch({
                    type: 'REGISTER_SUCCESS',
                    payload: data
                });
                console.log('Calling loadUser...');
                // Temporary: Force navigation after successful registration
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 100);
                loadUser();
            } else {
                console.log('Registration failed:', data.message);
                dispatch({
                    type: 'REGISTER_FAIL',
                    payload: data.message
                });
            }
        } catch (err) {
            console.error('Registration error:', err);
            dispatch({
                type: 'REGISTER_FAIL',
                payload: 'Registration failed'
            });
        }
    };

    // Login user
    const login = async (formData) => {
        console.log('AuthContext login called with:', formData);
        dispatch({ type: 'SET_LOADING', payload: true });

        try {
            console.log('Making fetch request to /api/v1/auth/login');
            const res = await fetch('/api/v1/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            console.log('Response received:', res.status, res.statusText);
            
            if (res.status === 429) {
                dispatch({
                    type: 'LOGIN_FAIL',
                    payload: 'Too many login attempts. Please wait a few minutes and try again.'
                });
                return;
            }
            
            const data = await res.json();
            console.log('Response data:', data);

            if (data.success) {
                console.log('Login successful!');
                console.log('User data received:', data.user);
                dispatch({
                    type: 'LOGIN_SUCCESS',
                    payload: {
                        token: data.token,
                        user: data.user
                    }
                });
                // Navigate immediately after successful login
                setTimeout(() => {
                    window.location.href = '/dashboard';
                }, 100);
            } else {
                console.log('Login failed:', data.message);
                dispatch({
                    type: 'LOGIN_FAIL',
                    payload: data.message
                });
            }
        } catch (err) {
            console.error('Login error:', err);
            dispatch({
                type: 'LOGIN_FAIL',
                payload: 'Login failed - please check your connection and try again'
            });
        }
    };

    // Logout
    const logout = () => {
        dispatch({ type: 'LOGOUT' });
    };

    // Clear errors
    const clearErrors = () => {
        dispatch({ type: 'CLEAR_ERRORS' });
    };

    useEffect(() => {
        // Check if user is already logged in from localStorage
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
            try {
                const user = JSON.parse(storedUser);
                dispatch({
                    type: 'LOGIN_SUCCESS',
                    payload: {
                        token: token,
                        user: user
                    }
                });
            } catch (error) {
                console.error('Error parsing stored user:', error);
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                dispatch({ 
                    type: 'SET_LOADING', 
                    payload: false 
                });
            }
        } else {
            dispatch({ 
                type: 'SET_LOADING', 
                payload: false 
            });
        }
    }, []);

    return (
        <AuthContext.Provider
            value={{
                ...state,
                register,
                login,
                logout,
                clearErrors,
                loadUser
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};