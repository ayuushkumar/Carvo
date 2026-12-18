
import { useState } from 'react'
import { Link, Routes, Route } from 'react-router-dom'

import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import Rides from './pages/Rides.jsx'
import RideDetails from './pages/RideDetails.jsx'
import BookingConfirmation from './pages/BookingConfirmation.jsx'
import OfferRide from './pages/OfferRide.jsx'
import MyRides from './pages/MyRides.jsx'
import Profile from './pages/Profile.jsx'
import Vehicles from './pages/Vehicles.jsx'
import Reviews from './pages/Reviews.jsx'
import Safety from './pages/Safety.jsx'
import RideRescue from './pages/RideRescue.jsx'
import Community from './pages/Community.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

import Navbar from './components/Navbar.jsx'
import { AuthProvider } from "./context/AuthContext.jsx";
import { useAuth } from "./hooks/useAuth.js";

function Home() {

    const { isAuthenticated } = useAuth()

    const [distance, setDistance] = useState('100')
    const [mileage, setMileage] = useState('15')
    const [fuelPrice, setFuelPrice] = useState('100')
    const [passengers, setPassengers] = useState('4')
    const [calculated, setCalculated] = useState(false)

    const validInputs =
        distance.trim() !== '' &&
        mileage.trim() !== '' &&
        fuelPrice.trim() !== '' &&
        passengers.trim() !== '' &&
        Number(distance) > 0 &&
        Number(mileage) > 0 &&
        Number(fuelPrice) > 0 &&
        Number.isInteger(Number(passengers)) &&
        Number(passengers) >= 1

    const fuelCost = validInputs
        ? (Number(distance) / Number(mileage)) * Number(fuelPrice)
        : 0

    const costPerPerson = validInputs
        ? fuelCost / Number(passengers)
        : 0

    const money = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(amount)

    return (

        <div className="min-h-screen bg-slate-50 text-slate-900">

            <main className="mx-auto max-w-6xl px-6 py-16">

                {/* Homepage Hero Section */}

                <section className="py-8">

                    <p className="font-semibold text-emerald-700">
                        BETTER JOURNEYS, TOGETHER
                    </p>

                    <h1 className="mt-4 max-w-3xl text-5xl font-extrabold leading-tight md:text-6xl">
                        Your journey.{' '}
                        <span className="text-emerald-700">
                            Shared smarter.
                        </span>
                    </h1>

                    <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
                        Find people going your way, share the ride, and make every trip
                        more affordable with Carvo.
                    </p>

                    <div className="mt-8 flex flex-wrap gap-4">

                        <Link
                            to={isAuthenticated ? '/rides' : '/signup'}
                            className="rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-800"
                        >
                            {isAuthenticated
                                ? 'Find a ride →'
                                : 'Get started →'}
                        </Link>

                        <a
                            href="#how-it-works"
                            className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold hover:bg-slate-100"
                        >
                            How it works
                        </a>

                        <a
                            href="#fare-calculator"
                            className="rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-3 font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                            Calculate fare ↓
                        </a>

                    </div>

                </section>


                {/* Homepage Ride Search */}

                <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

                    <div className="mb-6">

                        <p className="font-semibold text-emerald-700">
                            YOUR NEXT JOURNEY STARTS HERE
                        </p>

                        <h2 className="mt-2 text-2xl font-bold md:text-3xl">
                            Find your perfect ride
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Choose your route and travel date to find people going your way.
                        </p>

                    </div>

                    <form
                        className="grid gap-5 md:grid-cols-2 lg:grid-cols-4"
                        onSubmit={(event) => {

                            event.preventDefault()

                            const formData = new FormData(event.currentTarget)

                            const from = formData.get('from').trim()
                            const to = formData.get('to').trim()
                            const date = formData.get('date')

                            const params = new URLSearchParams({
                                from,
                                to,
                                date,
                            })

                            window.location.href = `/rides?${params.toString()}`

                        }}
                    >

                        {/* Origin */}

                        <div>

                            <label
                                htmlFor="ride-from"
                                className="mb-2 block text-sm font-semibold"
                            >
                                From
                            </label>

                            <input
                                id="ride-from"
                                name="from"
                                type="text"
                                placeholder="Starting location"
                                required
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Destination */}

                        <div>

                            <label
                                htmlFor="ride-to"
                                className="mb-2 block text-sm font-semibold"
                            >
                                To
                            </label>

                            <input
                                id="ride-to"
                                name="to"
                                type="text"
                                placeholder="Your destination"
                                required
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Travel Date */}

                        <div>

                            <label
                                htmlFor="ride-date"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Travel date
                            </label>

                            <input
                                id="ride-date"
                                name="date"
                                type="date"
                                min={new Date().toLocaleDateString('en-CA')}
                                required
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Search Button */}

                        <div className="flex items-end">

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-emerald-700 px-5 py-3 font-semibold text-white transition hover:bg-emerald-800"
                            >
                                Search rides →
                            </button>

                        </div>

                    </form>

                </section>


                {/* Fair Fare Calculator */}

                <section
                    id="fare-calculator"
                    className="mt-16 scroll-mt-8 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm md:p-10"
                >

                    <div className="max-w-2xl">

                        <p className="font-semibold uppercase tracking-wider text-emerald-700">
                            Share the cost
                        </p>

                        <h2 className="mt-2 text-3xl font-bold md:text-4xl">
                            Fair Fare Calculator
                        </h2>

                        <p className="mt-3 leading-7 text-slate-600">
                            Estimate the fuel cost of your journey and see how much each
                            person would contribute when sharing the ride.
                        </p>

                    </div>


                    {/* Calculator Form */}

                    <form
                        className="mt-8 grid gap-6 md:grid-cols-2"
                        onSubmit={(event) => {

                            event.preventDefault()
                            setCalculated(true)

                        }}
                    >

                        {/* Journey Distance */}

                        <div>

                            <label
                                htmlFor="distance"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Journey distance (km)
                            </label>

                            <input
                                id="distance"
                                type="number"
                                min="0.1"
                                step="any"
                                required
                                value={distance}
                                onChange={(event) => {

                                    setDistance(event.target.value)
                                    setCalculated(false)

                                }}
                                placeholder="e.g. 100"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Vehicle Mileage */}

                        <div>

                            <label
                                htmlFor="mileage"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Vehicle mileage (km/litre)
                            </label>

                            <input
                                id="mileage"
                                type="number"
                                min="0.1"
                                step="any"
                                required
                                value={mileage}
                                onChange={(event) => {

                                    setMileage(event.target.value)
                                    setCalculated(false)

                                }}
                                placeholder="e.g. 15"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Fuel Price */}

                        <div>

                            <label
                                htmlFor="fuelPrice"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Fuel price (₹ per litre)
                            </label>

                            <input
                                id="fuelPrice"
                                type="number"
                                min="0.01"
                                step="any"
                                required
                                value={fuelPrice}
                                onChange={(event) => {

                                    setFuelPrice(event.target.value)
                                    setCalculated(false)

                                }}
                                placeholder="e.g. 100"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Number of Passengers */}

                        <div>

                            <label
                                htmlFor="passengers"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Number of people sharing
                            </label>

                            <input
                                id="passengers"
                                type="number"
                                min="1"
                                step="1"
                                required
                                value={passengers}
                                onChange={(event) => {

                                    setPassengers(event.target.value)
                                    setCalculated(false)

                                }}
                                placeholder="e.g. 4"
                                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                            />

                        </div>


                        {/* Calculate Button */}

                        <div className="md:col-span-2">

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-emerald-700 px-6 py-3 font-semibold text-white transition hover:bg-emerald-800 sm:w-auto"
                            >
                                Calculate fair fare
                            </button>

                        </div>

                    </form>


                    {/* Calculation Results */}

                    {calculated && validInputs && (

                        <div
                            aria-live="polite"
                            className="mt-8 grid gap-4 sm:grid-cols-2"
                        >

                            <div className="rounded-2xl bg-slate-50 p-6">

                                <p className="text-sm font-medium text-slate-600">
                                    Estimated total fuel cost
                                </p>

                                <p className="mt-2 text-3xl font-bold text-slate-900">
                                    {money(fuelCost)}
                                </p>

                            </div>

                            <div className="rounded-2xl bg-emerald-50 p-6">

                                <p className="text-sm font-medium text-emerald-800">
                                    Estimated cost per person
                                </p>

                                <p className="mt-2 text-3xl font-bold text-emerald-800">
                                    {money(costPerPerson)}
                                </p>

                            </div>

                            <p className="text-sm leading-6 text-slate-500 sm:col-span-2">
                                Estimate only: this calculation includes fuel cost, assumes
                                everyone shares it equally, and excludes tolls, parking,
                                maintenance, and other expenses.
                            </p>

                        </div>

                    )}


                    {/* Invalid Calculator Inputs */}

                    {calculated && !validInputs && (

                        <p
                            role="alert"
                            className="mt-4 text-sm font-medium text-red-600"
                        >
                            Please enter positive values for distance, mileage and fuel
                            price, and a whole number of people (at least 1).
                        </p>

                    )}

                </section>


                {/* How It Works Section */}

                <section
                    id="how-it-works"
                    className="mt-20 grid gap-6 md:grid-cols-3"
                >

                    {/* Step 1 */}

                    <div className="rounded-2xl border border-slate-200 bg-white p-6">

                        <div className="text-3xl">📍</div>

                        <h2 className="mt-4 text-xl font-bold">
                            Choose your route
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Enter your destination and travel plans.
                        </p>

                    </div>


                    {/* Step 2 */}

                    <div className="rounded-2xl border border-slate-200 bg-white p-6">

                        <div className="text-3xl">🤝</div>

                        <h2 className="mt-4 text-xl font-bold">
                            Find your ride
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Connect with people travelling your way.
                        </p>

                    </div>


                    {/* Step 3 */}

                    <div className="rounded-2xl border border-slate-200 bg-white p-6">

                        <div className="text-3xl">🌿</div>

                        <h2 className="mt-4 text-xl font-bold">
                            Travel together
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Share costs and make better journeys.
                        </p>

                    </div>

                </section>

            </main>

        </div>

    )

}


// Global Application


function App() {

    return (

        <AuthProvider>

            <Navbar />

            <Routes>

                {/* Public Routes */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/signup"
                    element={<Signup />}
                />

                <Route
                    path="/safety"
                    element={<Safety />}
                />

                <Route
                    path="/ride-rescue"
                    element={<RideRescue />}
                />


                {/* Protected Ride Routes */}

                <Route
                    path="/rides"
                    element={
                        <ProtectedRoute>
                            <Rides />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/ride-details"
                    element={
                        <ProtectedRoute>
                            <RideDetails />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/booking-confirmation"
                    element={
                        <ProtectedRoute>
                            <BookingConfirmation />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/offer-ride"
                    element={
                        <ProtectedRoute>
                            <OfferRide />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/my-rides"
                    element={
                        <ProtectedRoute>
                            <MyRides />
                        </ProtectedRoute>
                    }
                />


                {/* Protected Account Routes */}

                <Route
                    path="/profile"
                    element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/vehicles"
                    element={
                        <ProtectedRoute>
                            <Vehicles />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reviews"
                    element={
                        <ProtectedRoute>
                            <Reviews />
                        </ProtectedRoute>
                    }
                />


                {/* Protected Community Route */}

                <Route
                    path="/community"
                    element={
                        <ProtectedRoute>
                            <Community />
                        </ProtectedRoute>
                    }
                />

            </Routes>

        </AuthProvider>

    )

}

export default App