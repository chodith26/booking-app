import { createContext, useContext, useEffect, useState, useCallback } from 'react';


import {
    me,
    login as apiLogin,
    register as apiRegister,
    logout as apiLogout
} from "./api.js";

const AuthContext = createContext();

function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [status, setStatus] = useState("loading");
    const [error, setError] = useState(null);

    // Check the current login session
    const checkSession = useCallback(async () => {
        setStatus("loading");
        setError(null);

        try {
            const data = await me();

            setUser(data.user);
            setStatus("ready");
        } catch (error) {
            if (error.status === 401) {
                setUser(null);
                setStatus("ready");
                setError(null);
            } else {
                setUser(null);
                setStatus("unavailable");
                setError(error);
            }
        }
    }, []);

    // Check session when AuthProvider mounts
    useEffect(() => {
        let ignore = false;

        async function loadSession() {
            setStatus("loading");
            setError(null);

            try {
                const data = await me();

                if (!ignore) {
                    setUser(data.user);
                    setStatus("ready");
                }
            } catch (error) {
                if (!ignore) {
                    if (error.status === 401) {
                        setUser(null);
                        setStatus("ready");
                        setError(null);
                    } else {
                        setUser(null);
                        setStatus("unavailable");
                        setError(error);
                    }
                }
            }
        }

        loadSession();

        return () => {
            ignore = true;
        };
    }, []);

    // Login
    async function login(email, password) {
        const data = await apiLogin(email, password);

        setUser(data.user);
        setStatus("ready");
        setError(null);

        return data;
    }

    // Register
    async function register(name, email, password) {
        const data = await apiRegister(name, email, password);

        setUser(data.user);
        setStatus("ready");
        setError(null);

        return data;
    }

    // Logout
    async function logout() {
        await apiLogout();

        setUser(null);
        setStatus("ready");
        setError(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                status,
                error,
                login,
                register,
                logout,
                retrySession: checkSession
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// Custom hook
function useAuth() {
    return useContext(AuthContext);
}

export { AuthProvider, useAuth };
