
import {
    useState,
    useEffect,
    useCallback,
} from "react";

import { AuthContext } from "./AuthContextBase.js";

// Check whether a JWT has expired
function isTokenValid(token) {
    if (!token) {
        return false;
    }

    try {
        const payload = token
            .split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const decoded = JSON.parse(atob(payload));

        return (
            typeof decoded.exp === "number" &&
            decoded.exp * 1000 > Date.now()
        );
    } catch {
        return false;
    }
}

// Restore the existing login session
function readStoredSession() {
    try {
        const token = localStorage.getItem("carvoToken");

        if (!isTokenValid(token)) {
            return {
                token: null,
                user: null,
            };
        }

        const storedUser = localStorage.getItem("carvoUser");

        return {
            token,
            user: storedUser ? JSON.parse(storedUser) : null,
        };
    } catch {
        return {
            token: null,
            user: null,
        };
    }
}

export function AuthProvider({ children }) {

    const [session, setSession] = useState(readStoredSession);

    const { token, user } = session;

    const isAuthenticated = isTokenValid(token);

    // Save login information
    const login = useCallback((data) => {

        if (!isTokenValid(data.token)) {
            throw new Error("Invalid or expired login token.");
        }

        const userData = {
            id: data.id,
            fullName: data.fullName,
            email: data.email,
        };

        localStorage.setItem("carvoToken", data.token);

        localStorage.setItem(
            "carvoUser",
            JSON.stringify(userData)
        );

        setSession({
            token: data.token,
            user: userData,
        });

    }, []);

    // Clear the login session
    const logout = useCallback(() => {

        localStorage.removeItem("carvoToken");
        localStorage.removeItem("carvoUser");

        setSession({
            token: null,
            user: null,
        });

    }, []);

    // Synchronize authentication across browser tabs
    useEffect(() => {

        function handleStorage(event) {

            if (
                event.key === "carvoToken" ||
                event.key === "carvoUser" ||
                event.key === null
            ) {
                setSession(readStoredSession());
            }

        }

        window.addEventListener("storage", handleStorage);

        return () => {
            window.removeEventListener(
                "storage",
                handleStorage
            );
        };

    }, []);

    // Remove invalid stored sessions
    useEffect(() => {

        if (!token) {

            localStorage.removeItem("carvoToken");
            localStorage.removeItem("carvoUser");

            return;
        }

        // Check token expiration periodically
        const interval = window.setInterval(() => {

            const storedToken =
                localStorage.getItem("carvoToken");

            if (storedToken !== token) {
                setSession(readStoredSession());
                return;
            }

            if (!isTokenValid(token)) {
                logout();
            }

        }, 1000);

        return () => {
            window.clearInterval(interval);
        };

    }, [token, logout]);

    return (

        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated,
                login,
                logout,
            }}
        >

            {children}

        </AuthContext.Provider>

    );
}
