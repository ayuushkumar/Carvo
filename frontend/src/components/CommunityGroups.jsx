
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { communityRequest } from '../services/communityApi'

const emptyForm = {
    name: '',
    description: '',
    category: 'COLLEGE',
    location: '',
}

const categories = [
    { value: 'ALL', label: 'All Groups' },
    { value: 'COLLEGE', label: 'College' },
    { value: 'CITY', label: 'City' },
    { value: 'ROUTE', label: 'Route' },
]

const categoryIcons = {
    COLLEGE: '🎓',
    CITY: '🏙️',
    ROUTE: '🛣️',
}

const inputClass =
    'w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100'

const primaryButton =
    'rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50'

const secondaryButton =
    'rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50'

function CommunityGroups() {
    const [groupTab, setGroupTab] = useState('discover')

    const [groups, setGroups] = useState([])
    const [myGroups, setMyGroups] = useState([])

    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)

    const [error, setError] = useState('')
    const [actionError, setActionError] = useState('')
    const [success, setSuccess] = useState('')

    const [category, setCategory] = useState('ALL')
    const [keyword, setKeyword] = useState('')
    const [appliedKeyword, setAppliedKeyword] = useState('')

    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState({ ...emptyForm })

    const busy = loading || submitting

    // Fetch community groups and personal memberships
    async function fetchGroups(
        selectedCategory = category,
        searchKeyword = appliedKeyword
    ) {
        setLoading(true)
        setError('')

        try {
            let endpoint = '/groups'

            if (searchKeyword) {
                const params = new URLSearchParams({
                    keyword: searchKeyword,
                })

                endpoint = `/groups/search?${params.toString()}`
            } else if (selectedCategory !== 'ALL') {
                const params = new URLSearchParams({
                    category: selectedCategory,
                })

                endpoint = `/groups/category?${params.toString()}`
            }

            const [available, personal] = await Promise.all([
                communityRequest(endpoint),
                communityRequest('/groups/my-groups'),
            ])

            // Combine keyword search with category filtering
            const filteredGroups =
                selectedCategory === 'ALL'
                    ? available
                    : available.filter(
                        (group) => group.category === selectedCategory
                    )

            setGroups(filteredGroups)
            setMyGroups(personal)
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchGroups('ALL', '')
    }, [])

    // Search groups
    async function searchGroups(event) {
        event.preventDefault()

        const searchKeyword = keyword.trim()

        setAppliedKeyword(searchKeyword)
        setGroupTab('discover')

        await fetchGroups(category, searchKeyword)
    }

    // Filter groups by category
    async function filterGroups(selectedCategory) {
        setCategory(selectedCategory)

        await fetchGroups(
            selectedCategory,
            appliedKeyword
        )
    }

    // Reset search and category
    async function resetFilters() {
        setKeyword('')
        setAppliedKeyword('')
        setCategory('ALL')

        await fetchGroups('ALL', '')
    }

    // Update create group form
    function handleChange(event) {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }))
    }

    // Create a new community group
    async function createGroup(event) {
        event.preventDefault()

        setActionError('')
        setSuccess('')

        const name = form.name.trim()
        const location = form.location.trim()

        if (!name || !location) {
            setActionError(
                'Please enter a group name and location.'
            )
            return
        }

        setSubmitting(true)

        try {
            await communityRequest('/groups', 'POST', {
                name,
                description: form.description.trim(),
                category: form.category,
                location,
            })

            setForm({ ...emptyForm })
            setShowForm(false)
            setGroupTab('my-groups')

            setSuccess(
                'Community group created successfully!'
            )

            await fetchGroups()
        } catch (error) {
            setActionError(error.message)
        } finally {
            setSubmitting(false)
        }
    }

    const displayedGroups =
        groupTab === 'discover' ? groups : myGroups

    return (
        <section className="mt-8">

            {/* Section Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold">
                        Community Groups
                    </h2>

                    <p className="mt-2 text-slate-600">
                        Discover college, city and route-based communities.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => fetchGroups()}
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
                            : '+ Create Group'}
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

            {/* Create Group Form */}
            {showForm && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

                    <h3 className="text-xl font-bold">
                        Create a Community Group
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                        Bring people together around a college,
                        city or shared travel route.
                    </p>

                    <form
                        onSubmit={createGroup}
                        className="mt-6 grid gap-5 md:grid-cols-2"
                    >

                        <div>
                            <label
                                htmlFor="group-name"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Group Name
                            </label>

                            <input
                                id="group-name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Chitkara University Carpool"
                                maxLength={100}
                                required
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="group-category"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Category
                            </label>

                            <select
                                id="group-category"
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className={inputClass}
                            >
                                <option value="COLLEGE">
                                    College
                                </option>

                                <option value="CITY">
                                    City
                                </option>

                                <option value="ROUTE">
                                    Route
                                </option>
                            </select>
                        </div>

                        <div className="md:col-span-2">

                            <label
                                htmlFor="group-location"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Location / Route
                            </label>

                            <input
                                id="group-location"
                                name="location"
                                type="text"
                                value={form.location}
                                onChange={handleChange}
                                placeholder="e.g. Rajpura or Chandigarh to Delhi"
                                maxLength={255}
                                required
                                className={inputClass}
                            />

                        </div>

                        <div className="md:col-span-2">

                            <label
                                htmlFor="group-description"
                                className="mb-2 block text-sm font-semibold"
                            >
                                Description (Optional)
                            </label>

                            <textarea
                                id="group-description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Tell people what this community is about..."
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
                                    : 'Create Community Group'}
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

            {/* Group Sub-Tabs */}
            <div className="mt-6 flex flex-wrap gap-3 border-b border-slate-200 pb-4">

                <button
                    type="button"
                    onClick={() => setGroupTab('discover')}
                    className={`rounded-xl px-5 py-3 text-sm font-semibold ${
                        groupTab === 'discover'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'text-slate-600 hover:bg-slate-100'
                    }`}
                >
                    Discover ({groups.length})
                </button>

                <button
                    type="button"
                    onClick={() => setGroupTab('my-groups')}
                    className={`rounded-xl px-5 py-3 text-sm font-semibold ${
                        groupTab === 'my-groups'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'text-slate-600 hover:bg-slate-100'
                    }`}
                >
                    My Groups ({myGroups.length})
                </button>

            </div>

            {/* Search and Category Filters */}
            {groupTab === 'discover' && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

                    <h3 className="text-lg font-bold">
                        Find Your Community
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                        Search by group name or location.
                    </p>

                    <form
                        onSubmit={searchGroups}
                        className="mt-5 flex flex-wrap gap-3"
                    >

                        <input
                            type="text"
                            aria-label="Search community groups"
                            value={keyword}
                            onChange={(event) =>
                                setKeyword(event.target.value)
                            }
                            placeholder="Search groups by name or location..."
                            maxLength={255}
                            className={`${inputClass} flex-1`}
                        />

                        <button
                            type="submit"
                            disabled={busy}
                            className={primaryButton}
                        >
                            🔍 Search
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={resetFilters}
                            className={secondaryButton}
                        >
                            Reset
                        </button>

                    </form>

                    {/* Category Buttons */}
                    <div className="mt-5 flex flex-wrap gap-2">

                        {categories.map((item) => (
                            <button
                                key={item.value}
                                type="button"
                                disabled={busy}
                                onClick={() =>
                                    filterGroups(item.value)
                                }
                                className={`rounded-full border px-4 py-2 text-sm font-semibold transition disabled:opacity-50 ${
                                    category === item.value
                                        ? 'border-emerald-200 bg-emerald-100 text-emerald-800'
                                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}

                    </div>

                    {appliedKeyword && (
                        <p className="mt-4 text-sm font-medium text-emerald-700">
                            Showing results for "{appliedKeyword}"
                        </p>
                    )}

                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                    <p className="font-medium text-slate-600">
                        Loading community groups...
                    </p>
                </div>
            )}

            {/* API Error */}
            {!loading && error && (
                <div
                    role="alert"
                    className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-6"
                >

                    <p className="font-medium text-red-700">
                        {error}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-4">

                        <button
                            type="button"
                            onClick={() => fetchGroups()}
                            className="font-semibold text-emerald-700 hover:underline"
                        >
                            Try Again
                        </button>

                        <Link
                            to="/login"
                            className="font-semibold text-emerald-700 hover:underline"
                        >
                            Go to Login →
                        </Link>

                    </div>
                </div>
            )}

            {/* Empty State */}
            {!loading &&
                !error &&
                displayedGroups.length === 0 && (

                    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">

                        <div className="text-5xl">👥</div>

                        <h3 className="mt-4 text-xl font-bold">
                            {groupTab === 'discover'
                                ? 'No community groups found'
                                : 'You have not joined any groups'}
                        </h3>

                        <p className="mt-2 text-slate-500">
                            {groupTab === 'discover'
                                ? 'Try another search or create a new community.'
                                : 'Discover communities or create your own group.'}
                        </p>

                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                                if (groupTab === 'my-groups') {
                                    setGroupTab('discover')
                                } else {
                                    resetFilters()
                                }
                            }}
                            className={`mt-5 ${secondaryButton}`}
                        >
                            {groupTab === 'discover'
                                ? 'Show All Groups'
                                : 'Discover Groups'}
                        </button>

                    </div>
                )}

            {/* Community Group Cards */}
            {!loading &&
                !error &&
                displayedGroups.length > 0 && (

                    <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                        {displayedGroups.map((group) => {

                            const membership = myGroups.find(
                                (item) => item.id === group.id
                            )

                            return (
                                <article
                                    key={group.id}
                                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                >

                                    {/* Group Header */}
                                    <div className="flex items-start gap-3">

                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-3xl">
                                            {categoryIcons[group.category] || '👥'}
                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <h3 className="break-words text-lg font-bold">
                                                {group.name}
                                            </h3>

                                            <p className="mt-1 break-words text-sm text-slate-500">
                                                📍 {group.location}
                                            </p>

                                        </div>

                                    </div>

                                    {/* Category and Role */}
                                    <div className="mt-4 flex flex-wrap gap-2">

                                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                                            {group.category}
                                        </span>

                                        {membership && (
                                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                                                {membership.role === 'ADMIN'
                                                    ? 'Admin'
                                                    : 'Joined'}
                                            </span>
                                        )}

                                    </div>

                                    {/* Group Description */}
                                    <p className="mt-4 flex-1 break-words text-sm leading-6 text-slate-600">
                                        {group.description ||
                                            'No description provided.'}
                                    </p>

                                    {/* Group Details */}
                                    <div className="mt-5 rounded-xl bg-slate-50 p-4">

                                        <p className="text-sm font-semibold text-slate-700">
                                            👥 {group.memberCount}{' '}
                                            {group.memberCount === 1
                                                ? 'member'
                                                : 'members'}
                                        </p>

                                        <p className="mt-2 break-words text-xs text-slate-500">
                                            Created by {group.createdByName}
                                        </p>

                                    </div>

                                    {/* Membership Status */}
                                    <div className="mt-5 border-t border-slate-100 pt-4">

                                        {membership ? (
                                            <p className="text-sm font-semibold text-emerald-700">
                                                {membership.role === 'ADMIN'
                                                    ? '✓ You are the group admin'
                                                    : '✓ You are a member'}
                                            </p>
                                        ) : (
                                            <p className="text-sm text-slate-500">
                                                Open community
                                            </p>
                                        )}

                                    </div>

                                </article>
                            )
                        })}

                    </div>
                )}

        </section>
    )
}

export default CommunityGroups
