import CommunityGroups from '../components/CommunityGroups.jsx'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { communityRequest } from '../services/communityApi'
import ConnectButton from '../components/ConnectButton.jsx'

const emptyForm = {
    origin: '',
    destination: '',
    departureTime: '',
    description: '',
}

const emptySearch = {
    origin: '',
    destination: '',
}

function Community() {
    const [activeTab, setActiveTab] = useState('buddies')
    const [buddyTab, setBuddyTab] = useState('discover')

    // Travel plan states
    const [travelPlans, setTravelPlans] = useState([])
    const [myPlans, setMyPlans] = useState([])
    const [loadingPlans, setLoadingPlans] = useState(true)
    const [planError, setPlanError] = useState('')
    const [success, setSuccess] = useState('')
    const [actionError, setActionError] = useState('')

    // Create travel plan states
    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState({ ...emptyForm })
    const [submitting, setSubmitting] = useState(false)
    const [cancellingId, setCancellingId] = useState(null)

    // Search states
    const [searchForm, setSearchForm] = useState({ ...emptySearch })
    const [appliedSearch, setAppliedSearch] = useState(null)
    const [searchError, setSearchError] = useState('')

    const tabs = [
        { id: 'buddies', label: 'Travel Buddies', icon: '🤝' },
        { id: 'groups', label: 'Community Groups', icon: '👥' },
        { id: 'connections', label: 'My Connections', icon: '🔗' },
    ]

    const inputClass =
        'w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'

    const primaryButton =
        'rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50'

    const secondaryButton =
        'rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50'

    const busy =
        loadingPlans || submitting || cancellingId !== null

    // Fetch available and personal travel plans
    async function fetchTravelPlans(filters = appliedSearch) {
        setLoadingPlans(true)
        setPlanError('')

        try {
            let endpoint = '/travel-plans'

            if (filters) {
                const params = new URLSearchParams({
                    origin: filters.origin,
                    destination: filters.destination,
                })

                endpoint = `/travel-plans/search?${params.toString()}`
            }

            const [available, personal] = await Promise.all([
                communityRequest(endpoint),
                communityRequest('/travel-plans/my-plans'),
            ])

            setTravelPlans(available)
            setMyPlans(personal)
        } catch (error) {
            setPlanError(error.message)
        } finally {
            setLoadingPlans(false)
        }
    }

    useEffect(() => {
        fetchTravelPlans(null)
    }, [])

    // Update create form fields
    function handleChange(event) {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }))
    }

    // Update search form fields
    function handleSearchChange(event) {
        const { name, value } = event.target

        setSearchForm((previous) => ({
            ...previous,
            [name]: value,
        }))

        setSearchError('')
    }

    // Search travel buddies
    async function searchTravelBuddies(event) {
        event.preventDefault()

        setSearchError('')
        setSuccess('')
        setActionError('')

        const origin = searchForm.origin.trim()
        const destination = searchForm.destination.trim()

        if (!origin || !destination) {
            setSearchError('Please enter both locations.')
            return
        }

        if (origin.toLowerCase() === destination.toLowerCase()) {
            setSearchError('Origin and destination must be different.')
            return
        }

        const filters = { origin, destination }

        setAppliedSearch(filters)
        setBuddyTab('discover')

        await fetchTravelPlans(filters)
    }

    // Reset route search
    async function resetSearch() {
        setSearchForm({ ...emptySearch })
        setAppliedSearch(null)
        setSearchError('')

        await fetchTravelPlans(null)
    }

    // Create travel plan
    async function createTravelPlan(event) {
        event.preventDefault()

        setActionError('')
        setSuccess('')

        const origin = form.origin.trim()
        const destination = form.destination.trim()

        if (!origin || !destination) {
            setActionError('Please enter both locations.')
            return
        }

        if (origin.toLowerCase() === destination.toLowerCase()) {
            setActionError('Origin and destination must be different.')
            return
        }

        if (
            !form.departureTime ||
            !Number.isFinite(new Date(form.departureTime).getTime()) ||
            new Date(form.departureTime) <= new Date()
        ) {
            setActionError('Please select a future departure time.')
            return
        }

        setSubmitting(true)

        try {
            await communityRequest('/travel-plans', 'POST', {
                origin,
                destination,
                departureTime: form.departureTime,
                description: form.description.trim(),
            })

            setForm({ ...emptyForm })
            setShowForm(false)
            setBuddyTab('my-plans')
            setSuccess('Travel plan created successfully!')

            await fetchTravelPlans()
        } catch (error) {
            setActionError(error.message)
        } finally {
            setSubmitting(false)
        }
    }

    // Cancel travel plan
    async function cancelTravelPlan(planId) {
        const confirmed = window.confirm(
            'Are you sure you want to cancel this travel plan?'
        )

        if (!confirmed) return

        setActionError('')
        setSuccess('')
        setCancellingId(planId)

        try {
            await communityRequest(
                `/travel-plans/${planId}`,
                'DELETE'
            )

            setSuccess('Travel plan cancelled successfully.')

            await fetchTravelPlans()
        } catch (error) {
            setActionError(error.message)
        } finally {
            setCancellingId(null)
        }
    }

    // Format departure date
    function formatDate(value) {
        return new Date(value).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }

    // Minimum departure time
    function getMinimumDateTime() {
        const now = new Date()

        now.setMinutes(
            now.getMinutes() - now.getTimezoneOffset() + 1
        )

        return now.toISOString().slice(0, 16)
    }

    const displayedPlans =
        buddyTab === 'discover' ? travelPlans : myPlans

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">

            {/* Navigation */}
            <header className="border-b border-slate-200 bg-white">
                <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">

                    <Link
                        to="/"
                        className="text-2xl font-bold text-emerald-700"
                    >
                        carvo.
                    </Link>

                    <div className="flex flex-wrap items-center gap-5">

                        <Link
                            to="/rides"
                            className="text-sm font-medium hover:text-emerald-600"
                        >
                            Find a Ride
                        </Link>

                        <Link
                            to="/my-rides"
                            className="text-sm font-medium hover:text-emerald-600"
                        >
                            My Rides
                        </Link>

                        <Link
                            to="/community"
                            className="text-sm font-semibold text-emerald-700"
                        >
                            Community
                        </Link>

                        <Link
                            to="/profile"
                            className="text-sm font-medium hover:text-emerald-600"
                        >
                            Profile
                        </Link>

                    </div>
                </nav>
            </header>

            <main className="mx-auto max-w-6xl px-6 py-10">

                {/* Community Hero */}
                <section className="rounded-3xl bg-emerald-700 p-8 text-white md:p-12">

                    <p className="text-sm font-semibold tracking-widest text-emerald-100">
                        BETTER JOURNEYS, TOGETHER
                    </p>

                    <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">
                        Carvo Community
                    </h1>

                    <p className="mt-4 max-w-2xl text-lg text-emerald-100">
                        Find travel buddies, discover communities,
                        and connect with people going your way.
                    </p>

                </section>

                {/* Main Tabs */}
                <div className="mt-8 flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-3">

                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`rounded-xl px-5 py-3 text-sm font-semibold transition ${
                                activeTab === tab.id
                                    ? 'bg-emerald-700 text-white'
                                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700'
                            }`}
                        >
                            {tab.icon} {tab.label}
                        </button>
                    ))}

                </div>

                {/* ====================================== */}
                {/* TRAVEL BUDDIES                         */}
                {/* ====================================== */}

                {activeTab === 'buddies' && (
                    <section className="mt-8">

                        {/* Section Heading */}
                        <div className="flex flex-wrap items-center justify-between gap-4">

                            <div>
                                <h2 className="text-2xl font-bold">
                                    Find Travel Buddies
                                </h2>

                                <p className="mt-2 text-slate-600">
                                    Discover people travelling to similar destinations.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">

                                <button
                                    type="button"
                                    onClick={() => fetchTravelPlans()}
                                    disabled={busy}
                                    className={secondaryButton}
                                >
                                    ↻ Refresh
                                </button>

                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={() => {
                                        setShowForm(!showForm)
                                        setActionError('')
                                        setSuccess('')
                                    }}
                                    className={primaryButton}
                                >
                                    {showForm
                                        ? 'Close Form'
                                        : '+ Create Travel Plan'}
                                </button>

                            </div>
                        </div>

                        {/* Success Message */}
                        {success && (
                            <div
                                role="status"
                                className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 font-medium text-emerald-700"
                            >
                                {success}
                            </div>
                        )}

                        {/* Action Error */}
                        {actionError && (
                            <div
                                role="alert"
                                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 font-medium text-red-700"
                            >
                                {actionError}
                            </div>
                        )}

                        {/* Create Travel Plan Form */}
                        {showForm && (
                            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

                                <h3 className="text-xl font-bold">
                                    Create a Travel Plan
                                </h3>

                                <p className="mt-2 text-sm text-slate-500">
                                    Tell the community where and when
                                    you are planning to travel.
                                </p>

                                <form
                                    onSubmit={createTravelPlan}
                                    className="mt-6 grid gap-5 md:grid-cols-2"
                                >

                                    <div>
                                        <label
                                            htmlFor="origin"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            From
                                        </label>

                                        <input
                                            id="origin"
                                            type="text"
                                            name="origin"
                                            value={form.origin}
                                            onChange={handleChange}
                                            placeholder="e.g. Chandigarh"
                                            maxLength={255}
                                            required
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="destination"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            To
                                        </label>

                                        <input
                                            id="destination"
                                            type="text"
                                            name="destination"
                                            value={form.destination}
                                            onChange={handleChange}
                                            placeholder="e.g. Delhi"
                                            maxLength={255}
                                            required
                                            className={inputClass}
                                        />
                                    </div>

                                    <div className="md:col-span-2">

                                        <label
                                            htmlFor="departureTime"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Departure Date and Time
                                        </label>

                                        <input
                                            id="departureTime"
                                            type="datetime-local"
                                            name="departureTime"
                                            value={form.departureTime}
                                            onChange={handleChange}
                                            min={getMinimumDateTime()}
                                            required
                                            className={inputClass}
                                        />

                                    </div>

                                    <div className="md:col-span-2">

                                        <label
                                            htmlFor="description"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Description (Optional)
                                        </label>

                                        <textarea
                                            id="description"
                                            name="description"
                                            value={form.description}
                                            onChange={handleChange}
                                            placeholder="Tell others about your travel plans..."
                                            rows={4}
                                            maxLength={500}
                                            className={inputClass}
                                        />

                                        <p className="mt-1 text-right text-xs text-slate-500">
                                            {form.description.length}/500
                                        </p>

                                    </div>

                                    <div className="flex flex-wrap gap-3 md:col-span-2">

                                        <button
                                            type="submit"
                                            disabled={busy}
                                            className={primaryButton}
                                        >
                                            {submitting
                                                ? 'Creating...'
                                                : 'Publish Travel Plan'}
                                        </button>

                                        <button
                                            type="button"
                                            disabled={submitting}
                                            onClick={() => {
                                                setShowForm(false)
                                                setActionError('')
                                            }}
                                            className={secondaryButton}
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </form>

                            </div>
                        )}

                        {/* Travel Buddy Sub-Tabs */}
                        <div className="mt-6 flex flex-wrap gap-3 border-b border-slate-200 pb-4">

                            <button
                                type="button"
                                onClick={() => setBuddyTab('discover')}
                                className={`rounded-xl px-5 py-3 text-sm font-semibold ${
                                    buddyTab === 'discover'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                Discover ({travelPlans.length})
                            </button>

                            <button
                                type="button"
                                onClick={() => setBuddyTab('my-plans')}
                                className={`rounded-xl px-5 py-3 text-sm font-semibold ${
                                    buddyTab === 'my-plans'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                My Travel Plans ({myPlans.length})
                            </button>

                        </div>

                        {/* ====================================== */}
                        {/* ROUTE SEARCH                           */}
                        {/* ====================================== */}

                        {buddyTab === 'discover' && (
                            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                                <h3 className="text-lg font-bold">
                                    Search Travel Buddies
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Find people travelling on your route.
                                </p>

                                <form
                                    onSubmit={searchTravelBuddies}
                                    className="mt-5 grid gap-4 md:grid-cols-2"
                                >

                                    <div>
                                        <label
                                            htmlFor="search-origin"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            From
                                        </label>

                                        <input
                                            id="search-origin"
                                            name="origin"
                                            type="text"
                                            value={searchForm.origin}
                                            onChange={handleSearchChange}
                                            placeholder="Starting location"
                                            maxLength={255}
                                            required
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="search-destination"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            To
                                        </label>

                                        <input
                                            id="search-destination"
                                            name="destination"
                                            type="text"
                                            value={searchForm.destination}
                                            onChange={handleSearchChange}
                                            placeholder="Your destination"
                                            maxLength={255}
                                            required
                                            className={inputClass}
                                        />
                                    </div>

                                    {searchError && (
                                        <p
                                            role="alert"
                                            className="text-sm font-medium text-red-600 md:col-span-2"
                                        >
                                            {searchError}
                                        </p>
                                    )}

                                    <div className="flex flex-wrap gap-3 md:col-span-2">

                                        <button
                                            type="submit"
                                            disabled={busy}
                                            className={primaryButton}
                                        >
                                            🔍 Search Travel Buddies
                                        </button>

                                        <button
                                            type="button"
                                            disabled={busy}
                                            onClick={resetSearch}
                                            className={secondaryButton}
                                        >
                                            Reset
                                        </button>

                                    </div>

                                </form>

                            </div>
                        )}

                        {/* Applied Search Information */}
                        {buddyTab === 'discover' &&
                            appliedSearch &&
                            !loadingPlans &&
                            !planError && (

                                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                                    <div>
                                        <p className="text-sm font-semibold text-emerald-800">
                                            Showing results for
                                        </p>

                                        <p className="mt-1 font-bold text-emerald-900">
                                            {appliedSearch.origin} → {appliedSearch.destination}
                                        </p>
                                    </div>

                                    <span className="text-sm font-medium text-emerald-700">
                                        {travelPlans.length}{' '}
                                        {travelPlans.length === 1
                                            ? 'travel plan found'
                                            : 'travel plans found'}
                                    </span>

                                </div>
                            )}

                        {/* Loading State */}
                        {loadingPlans && (
                            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                                <p className="font-medium text-slate-600">
                                    Loading travel plans...
                                </p>
                            </div>
                        )}

                        {/* API Error */}
                        {!loadingPlans && planError && (
                            <div
                                role="alert"
                                className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6"
                            >

                                <p className="font-medium text-red-700">
                                    {planError}
                                </p>

                                <Link
                                    to="/login"
                                    className="mt-3 inline-block font-semibold text-emerald-700 hover:underline"
                                >
                                    Go to login →
                                </Link>

                            </div>
                        )}

                        {/* Empty State */}
                        {!loadingPlans &&
                            !planError &&
                            displayedPlans.length === 0 && (

                                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">

                                    <div className="text-5xl">
                                        {buddyTab === 'discover' ? '🤝' : '📍'}
                                    </div>

                                    <h3 className="mt-4 text-xl font-bold">
                                        {buddyTab === 'discover'
                                            ? 'No travel buddies found'
                                            : 'No travel plans created'}
                                    </h3>

                                    <p className="mt-2 text-slate-500">
                                        {buddyTab === 'discover'
                                            ? appliedSearch
                                                ? 'No available travel plans match your route. Try another route or reset the search.'
                                                : 'There are no available travel plans right now.'
                                            : 'Create your first travel plan and find people going your way.'}
                                    </p>

                                    {buddyTab === 'discover' &&
                                        appliedSearch && (
                                            <button
                                                type="button"
                                                onClick={resetSearch}
                                                disabled={busy}
                                                className={`mt-5 ${secondaryButton}`}
                                            >
                                                Show All Travel Buddies
                                            </button>
                                        )}

                                    {buddyTab === 'my-plans' && (
                                        <button
                                            type="button"
                                            onClick={() => setShowForm(true)}
                                            disabled={busy}
                                            className={`mt-5 ${primaryButton}`}
                                        >
                                            + Create Travel Plan
                                        </button>
                                    )}

                                </div>
                            )}

                        {/* Travel Plan Cards */}
                        {!loadingPlans &&
                            !planError &&
                            displayedPlans.length > 0 && (

                                <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                                    {displayedPlans.map((plan) => (

                                        <article
                                            key={plan.id}
                                            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                        >

                                            {/* User Details */}
                                            <div className="flex items-center gap-3">

                                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">
                                                    {plan.userName
                                                        ?.charAt(0)
                                                        .toUpperCase() || '?'}
                                                </div>

                                                <div>
                                                    <h3 className="font-bold">
                                                        {plan.userName}
                                                    </h3>

                                                    <p className="text-sm text-slate-500">
                                                        {buddyTab === 'my-plans'
                                                            ? 'Your travel plan'
                                                            : 'Carvo member'}
                                                    </p>
                                                </div>

                                            </div>

                                            {/* Travel Route */}
                                            <div className="mt-5 rounded-xl bg-slate-50 p-4">

                                                <p className="text-xs font-semibold uppercase text-slate-500">
                                                    Travel route
                                                </p>

                                                <p className="mt-2 break-words text-lg font-bold text-slate-900">
                                                    {plan.origin} → {plan.destination}
                                                </p>

                                            </div>

                                            {/* Departure */}
                                            <div className="mt-4">

                                                <p className="text-sm text-slate-500">
                                                    Departure
                                                </p>

                                                <p className="mt-1 font-medium">
                                                    {formatDate(plan.departureTime)}
                                                </p>

                                            </div>

                                            {/* Description */}
                                            {plan.description && (
                                                <p className="mt-4 break-words text-sm leading-6 text-slate-600">
                                                    {plan.description}
                                                </p>
                                            )}

                                            {/* Status and Actions */}
                                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                        plan.status === 'CANCELLED'
                                                            ? 'bg-red-100 text-red-700'
                                                            : plan.status === 'ACTIVE' &&
                                                              new Date(plan.departureTime) <= new Date()
                                                            ? 'bg-slate-100 text-slate-600'
                                                            : 'bg-emerald-100 text-emerald-700'
                                                    }`}
                                                >
                                                    {plan.status === 'ACTIVE' &&
                                                    new Date(plan.departureTime) <= new Date()
                                                        ? 'Past departure'
                                                        : plan.status}
                                                </span>

                                                {buddyTab === 'my-plans' &&
                                                    plan.status === 'ACTIVE' && (

                                                        <button
                                                            type="button"
                                                            disabled={busy}
                                                            onClick={() =>
                                                                cancelTravelPlan(plan.id)
                                                            }
                                                            className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            {cancellingId === plan.id
                                                                ? 'Cancelling...'
                                                                : 'Cancel Plan'}
                                                        </button>
                                                    )}

                                            </div>

                                            {/* Connect with Travel Buddy */}
                                            {buddyTab === 'discover' && (
                                                <ConnectButton
                                                    userId={plan.userId}
                                                    userName={plan.userName}
                                                />
                                            )}

                                        </article>

                                    ))}

                                </div>
                            )}

                    </section>
                )}

                {/* ====================================== */}
                {/* COMMUNITY GROUPS                       */}
                {/* ====================================== */}

                {/* COMMUNITY GROUPS */}
                {activeTab === 'groups' && <CommunityGroups />}
                    <section className="mt-8">

                        <h2 className="text-2xl font-bold">
                            Community Groups
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Discover college, city and route-based communities.
                        </p>

                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">

                            <div className="text-5xl">
                                👥
                            </div>

                            <h3 className="mt-4 text-xl font-bold">
                                Find your community
                            </h3>

                            <p className="mt-2 text-slate-500">
                                Group discovery will be connected shortly.
                            </p>

                        </div>

                    </section>


                {/* ====================================== */}
                {/* MY CONNECTIONS                         */}
                {/* ====================================== */}

                {activeTab === 'connections' && (
                    <section className="mt-8">

                        <h2 className="text-2xl font-bold">
                            My Connections
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Manage your travel buddies and connection requests.
                        </p>

                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">

                            <div className="text-5xl">
                                🔗
                            </div>

                            <h3 className="mt-4 text-xl font-bold">
                                Build your travel network
                            </h3>

                            <p className="mt-2 text-slate-500">
                                Connection management will be connected shortly.
                            </p>

                        </div>

                    </section>
                )}

            </main>

        </div>
    )
}

export default Community
