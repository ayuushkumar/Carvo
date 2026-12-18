
import { useState, useEffect, useRef } from "react";
import {
    Link,
    NavLink,
    useNavigate,
    useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth.js";

function Navbar() {

    const { isAuthenticated } = useAuth();
    const location = useLocation();

    return (
        <NavbarContent
            key={`${location.key}-${isAuthenticated}`}
        />
    );
}

function NavbarContent() {

    const { user, isAuthenticated, logout } = useAuth();

    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);

    const profileRef = useRef(null);

    const fullName = user?.fullName?.trim() || "Carvo Member";
    const firstName = fullName.split(" ")[0];
    const initial = fullName.charAt(0).toUpperCase();

    const publicLinks = [
        { to: "/", label: "Home" },
        { to: "/rides", label: "Find a Ride" },
        { to: "/safety", label: "Safety" },
    ];

    const authenticatedLinks = [
        { to: "/", label: "Home" },
        { to: "/rides", label: "Find a Ride" },
        { to: "/offer-ride", label: "Offer a Ride" },
        { to: "/my-rides", label: "My Rides" },
        { to: "/community", label: "Community" },
    ];

    const profileLinks = [
        { to: "/profile", label: "My Profile", icon: "👤" },
        { to: "/vehicles", label: "My Vehicles", icon: "🚗" },
        { to: "/reviews", label: "Reviews", icon: "⭐" },
        { to: "/safety", label: "Safety", icon: "🛡️" },
    ];

    const navigationLinks = isAuthenticated
        ? authenticatedLinks
        : publicLinks;

    // Close profile dropdown when clicking outside
    useEffect(() => {

        function handleOutsideClick(event) {

            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setProfileOpen(false);
            }

        }

        function handleEscape(event) {

            if (event.key === "Escape") {
                setProfileOpen(false);
                setMobileOpen(false);
            }

        }

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {

            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleEscape
            );

        };

    }, []);

    // Handle logout from any page
    function handleLogout() {

        logout();

        setProfileOpen(false);
        setMobileOpen(false);

        navigate("/login", { replace: true });

    }

    // Highlight the currently active page
    function navLinkClass({ isActive }) {

        return `rounded-lg px-3 py-2 text-sm font-semibold transition ${
            isActive
                ? "bg-emerald-50 text-emerald-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-emerald-700"
        }`;

    }

    return (

        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-sm">

            <nav
                aria-label="Main navigation"
                className="mx-auto max-w-7xl px-4 sm:px-6"
            >

                <div className="flex min-h-20 items-center justify-between gap-4">

                    {/* Carvo Logo */}

                    <Link
                        to="/"
                        className="shrink-0 text-3xl font-bold tracking-tight text-emerald-700"
                    >
                        carvo.
                    </Link>

                    {/* Desktop Navigation */}

                    <div className="hidden items-center gap-1 lg:flex">

                        {navigationLinks.map((item) => (

                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === "/"}
                                className={navLinkClass}
                            >
                                {item.label}
                            </NavLink>

                        ))}

                    </div>

                    {/* Desktop Authentication */}

                    <div className="hidden items-center gap-3 lg:flex">

                        {/* SOS Button */}

                        <Link
                            to="/ride-rescue"
                            aria-label="SOS: Open Ride Rescue"
                            className="rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-700"
                        >
                            🆘 SOS Help
                        </Link>

                        {!isAuthenticated ? (

                            <>

                                <Link
                                    to="/login"
                                    className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                    Log in
                                </Link>

                                <Link
                                    to="/signup"
                                    className="rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
                                >
                                    Sign up
                                </Link>

                            </>

                        ) : (

                            <div
                                ref={profileRef}
                                className="relative"
                            >

                                {/* Profile Dropdown Button */}

                                <button
                                    type="button"
                                    aria-expanded={profileOpen}
                                    aria-controls="carvo-profile-dropdown"
                                    onClick={() =>
                                        setProfileOpen((previous) => !previous)
                                    }
                                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 transition hover:bg-slate-50"
                                >

                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                                        {initial}
                                    </span>

                                    <span className="max-w-28 truncate text-sm font-semibold text-slate-700">
                                        {firstName}
                                    </span>

                                    <span className="text-xs text-slate-500">
                                        {profileOpen ? "▲" : "▼"}
                                    </span>

                                </button>

                                {/* Profile Dropdown */}

                                {profileOpen && (

                                    <div
                                        id="carvo-profile-dropdown"
                                        className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
                                    >

                                        <div className="border-b border-slate-100 p-4">

                                            <p className="break-words font-bold text-slate-900">
                                                {fullName}
                                            </p>

                                            <p className="mt-1 break-all text-xs text-slate-500">
                                                {user?.email || "Carvo Member"}
                                            </p>

                                        </div>

                                        <div className="space-y-1 p-2">

                                            {profileLinks.map((item) => (

                                                <NavLink
                                                    key={item.to}
                                                    to={item.to}
                                                    onClick={() =>
                                                        setProfileOpen(false)
                                                    }
                                                    className={({ isActive }) =>
                                                        `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium ${
                                                            isActive
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`
                                                    }
                                                >

                                                    <span>{item.icon}</span>
                                                    {item.label}

                                                </NavLink>

                                            ))}

                                        </div>

                                        <div className="border-t border-slate-100 p-2">

                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                className="w-full rounded-lg px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                                            >
                                                ↪ Log out
                                            </button>

                                        </div>

                                    </div>

                                )}

                            </div>

                        )}

                    </div>

                    {/* Mobile Controls */}

                    <div className="flex items-center gap-2 lg:hidden">

                        <Link
                            to="/ride-rescue"
                            aria-label="SOS: Open Ride Rescue"
                            className="rounded-lg bg-red-600 px-3 py-2 text-sm font-bold text-white"
                        >
                            SOS
                        </Link>

                        <button
                            type="button"
                            aria-label={
                                mobileOpen
                                    ? "Close navigation menu"
                                    : "Open navigation menu"
                            }
                            aria-expanded={mobileOpen}
                            aria-controls="carvo-mobile-navigation"
                            onClick={() =>
                                setMobileOpen((previous) => !previous)
                            }
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xl text-slate-700 hover:bg-slate-100"
                        >
                            {mobileOpen ? "✕" : "☰"}
                        </button>

                    </div>

                </div>

                {/* Mobile Navigation */}

                {mobileOpen && (

                    <div
                        id="carvo-mobile-navigation"
                        className="space-y-2 border-t border-slate-200 py-4 lg:hidden"
                    >

                        {isAuthenticated && (

                            <div className="mb-3 flex items-center gap-3 rounded-xl bg-emerald-50 p-4">

                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
                                    {initial}
                                </span>

                                <div className="min-w-0">

                                    <p className="break-words font-semibold text-slate-900">
                                        {fullName}
                                    </p>

                                    <p className="break-all text-xs text-slate-500">
                                        {user?.email || "Carvo Member"}
                                    </p>

                                </div>

                            </div>

                        )}

                        {navigationLinks.map((item) => (

                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.to === "/"}
                                onClick={() => setMobileOpen(false)}
                                className={(props) =>
                                    `block ${navLinkClass(props)}`
                                }
                            >
                                {item.label}
                            </NavLink>

                        ))}

                        {isAuthenticated ? (

                            <>

                                <div className="my-3 border-t border-slate-200" />

                                {profileLinks.map((item) => (

                                    <NavLink
                                        key={item.to}
                                        to={item.to}
                                        onClick={() =>
                                            setMobileOpen(false)
                                        }
                                        className={(props) =>
                                            `block ${navLinkClass(props)}`
                                        }
                                    >
                                        {item.icon} {item.label}
                                    </NavLink>

                                ))}

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="mt-3 w-full rounded-xl bg-red-50 px-4 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-100"
                                >
                                    Log out
                                </button>

                            </>

                        ) : (

                            <div className="grid grid-cols-2 gap-3 pt-3">

                                <Link
                                    to="/login"
                                    className="rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-700"
                                >
                                    Log in
                                </Link>

                                <Link
                                    to="/signup"
                                    className="rounded-xl bg-emerald-700 px-4 py-3 text-center text-sm font-semibold text-white"
                                >
                                    Sign up
                                </Link>

                            </div>

                        )}

                    </div>

                )}

            </nav>

        </header>

    );

}

export default Navbar;
