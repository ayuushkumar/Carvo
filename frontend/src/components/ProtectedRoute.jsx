
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function ProtectedRoute({ children }) {

    const { isAuthenticated } = useAuth();

    const location = useLocation();

    // Redirect unauthenticated users to Login

    if (!isAuthenticated) {

        return (

            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname + location.search
                }}
            />

        );

    }

    // Allow authenticated users to access the page

    return children;

}
