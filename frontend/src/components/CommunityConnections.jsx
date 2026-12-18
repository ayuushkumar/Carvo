import { useConnections } from '../hooks/useConnections.js'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { communityRequest } from '../services/communityApi'

const primaryButton =
    'rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50'

const secondaryButton =
    'rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50'

const dangerButton =
    'rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50'

const statusStyles = {
    PENDING: 'bg-amber-100 text-amber-700',
    ACCEPTED: 'bg-emerald-100 text-emerald-700',
    REJECTED: 'bg-red-100 text-red-700',
}

function CommunityConnections() {
    const { refreshConnections } = useConnections()
    const [activeTab, setActiveTab] = useState('incoming')
    const [incoming, setIncoming] = useState([])
    const [outgoing, setOutgoing] = useState([])
    const [connections, setConnections] = useState([])

    // Loading and action states
    const [loading, setLoading] = useState(true)
    const [processingId, setProcessingId] = useState(null)

    // Message states
    const [error, setError] = useState('')
    const [actionError, setActionError] = useState('')
    const [success, setSuccess] = useState('')

    // Status filter
    const [statusFilter, setStatusFilter] = useState('ALL')

    const busy = loading || processingId !== null

    // Fetch all connection data
    async function fetchConnections() {

        setLoading(true)
        setError('')

        try {

            const [received, sent, accepted] = await Promise.all([
                communityRequest('/connections/incoming'),
                communityRequest('/connections/outgoing'),
                communityRequest('/connections/my-connections'),
            ])

            setIncoming(received)
            setOutgoing(sent)
            setConnections(accepted)

        } catch (error) {

            setError(error.message)

        } finally {

            setLoading(false)

        }
    }

useEffect(() => {

    let active = true

    Promise.all([
        communityRequest('/connections/incoming'),
        communityRequest('/connections/outgoing'),
        communityRequest('/connections/my-connections'),
    ])
        .then(([received, sent, accepted]) => {

            if (!active) return

            setIncoming(received)
            setOutgoing(sent)
            setConnections(accepted)

        })
        .catch((error) => {

            if (!active) return

            setError(error.message)

        })
        .finally(() => {

            if (active) {
                setLoading(false)
            }

        })

    return () => {
        active = false
    }

}, [])

    // Accept or reject a request
    async function respondToRequest(request, status) {

        if (busy || request.status !== 'PENDING') return

        if (status === 'REJECTED') {

            const confirmed = window.confirm(
                `Are you sure you want to reject the connection request from ${request.senderName}?`
            )

            if (!confirmed) return
        }

        setActionError('')
        setSuccess('')
        setProcessingId(request.id)

        try {

            await communityRequest(
                `/connections/${request.id}/respond`,
                'PATCH',
                { status }
            )

            if (status === 'ACCEPTED') {

                setSuccess(
                    `You are now connected with ${request.senderName}!`
                )

            } else {

                setSuccess('Connection request declined.')

            }

            await Promise.all([
                fetchConnections(),
                refreshConnections(),
            ])

        } catch (error) {

            setActionError(error.message)

        } finally {

            setProcessingId(null)

        }
    }

    // Change dashboard tab
    function changeTab(tab) {
        setActiveTab(tab)
        setStatusFilter('ALL')
        setActionError('')
        setSuccess('')
    }

    // Format date and time
    function formatDate(value) {

        if (!value) return 'Unavailable'

        return new Date(value).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short',
        })
    }

    // Find the other user in an accepted connection
    function getConnectedUser(request) {

        const isIncoming = incoming.some(
            (item) => item.id === request.id
        )

        return isIncoming
            ? {
                id: request.senderId,
                name: request.senderName,
            }
            : {
                id: request.receiverId,
                name: request.receiverName,
            }
    }

    const pendingIncoming = incoming.filter(
        (request) => request.status === 'PENDING'
    ).length

    const pendingOutgoing = outgoing.filter(
        (request) => request.status === 'PENDING'
    ).length

    const tabs = [
        {
            id: 'incoming',
            label: 'Incoming',
            count: incoming.length,
        },
        {
            id: 'outgoing',
            label: 'Outgoing',
            count: outgoing.length,
        },
        {
            id: 'connected',
            label: 'Connected',
            count: connections.length,
        },
    ]

    const summaryCards = [
        {
            label: 'Pending Incoming',
            value: pendingIncoming,
            icon: '📥',
        },
        {
            label: 'Pending Outgoing',
            value: pendingOutgoing,
            icon: '📤',
        },
        {
            label: 'Travel Buddies',
            value: connections.length,
            icon: '🤝',
        },
    ]

    const selectedRequests =
        activeTab === 'incoming'
            ? incoming
            : activeTab === 'outgoing'
                ? outgoing
                : connections

    const displayedRequests =
        activeTab === 'connected' || statusFilter === 'ALL'
            ? selectedRequests
            : selectedRequests.filter(
                (request) => request.status === statusFilter
            )

    return (
        <section className="mt-8">

            {/* Dashboard Heading */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h2 className="text-2xl font-bold">
                        My Connections
                    </h2>

                    <p className="mt-2 text-slate-600">
                        Manage your travel buddies and connection requests.
                    </p>
                </div>

                <button
                    type="button"
                    disabled={busy}
                    onClick={fetchConnections}
                    className={secondaryButton}
                >
                    ↻ Refresh
                </button>

            </div>

            {/* Summary Cards */}
            <div className="mt-6 grid gap-4 sm:grid-cols-3">

                {summaryCards.map((card) => (

                    <div
                        key={card.label}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >

                        <div className="flex items-center justify-between">

                            <p className="text-sm font-medium text-slate-500">
                                {card.label}
                            </p>

                            <span className="text-2xl">
                                {card.icon}
                            </span>

                        </div>

                        <p className="mt-3 text-3xl font-bold text-emerald-700">
                            {loading || error ? '—' : card.value}
                        </p>

                    </div>

                ))}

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
                    className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700"
                >
                    {actionError}
                </div>
            )}

            {/* Connection Tabs */}
            <div className="mt-6 flex flex-wrap gap-3 border-b border-slate-200 pb-4">

                {tabs.map((tab) => (

                    <button
                        key={tab.id}
                        type="button"
                        disabled={busy}
                        onClick={() => changeTab(tab.id)}
                        className={`rounded-xl px-5 py-3 text-sm font-semibold disabled:opacity-50 ${
                            activeTab === tab.id
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        {tab.label} ({tab.count})
                    </button>

                ))}

            </div>

            {/* Status Filters */}
            {activeTab !== 'connected' && (

                <div className="mt-5 flex flex-wrap gap-2">

                    {[
                        { value: 'ALL', label: 'All Requests' },
                        { value: 'PENDING', label: 'Pending' },
                        { value: 'ACCEPTED', label: 'Accepted' },
                        { value: 'REJECTED', label: 'Rejected' },
                    ].map((filter) => (

                        <button
                            key={filter.value}
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                setStatusFilter(filter.value)
                            }
                            className={`rounded-full border px-4 py-2 text-sm font-semibold disabled:opacity-50 ${
                                statusFilter === filter.value
                                    ? 'border-emerald-200 bg-emerald-100 text-emerald-800'
                                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                            }`}
                        >
                            {filter.label}
                        </button>

                    ))}

                </div>

            )}

            {/* Loading */}
            {loading && (
                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">

                    <p className="font-medium text-slate-500">
                        Loading your connections...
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

                    <div className="mt-4 flex flex-wrap gap-4">

                        <button
                            type="button"
                            onClick={fetchConnections}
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
                displayedRequests.length === 0 && (

                    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">

                        <div className="text-5xl">
                            {activeTab === 'incoming'
                                ? '📥'
                                : activeTab === 'outgoing'
                                    ? '📤'
                                    : '🤝'}
                        </div>

                        <h3 className="mt-4 text-xl font-bold">

                            {statusFilter !== 'ALL' &&
                                activeTab !== 'connected'
                                ? `No ${statusFilter.toLowerCase()} requests`
                                : activeTab === 'incoming'
                                    ? 'No incoming requests'
                                    : activeTab === 'outgoing'
                                        ? 'No outgoing requests'
                                        : 'No connections yet'}

                        </h3>

                        <p className="mt-2 text-slate-500">
                            Discover travel buddies and grow your travel network.
                        </p>

                        {statusFilter !== 'ALL' &&
                            activeTab !== 'connected' && (

                                <button
                                    type="button"
                                    onClick={() =>
                                        setStatusFilter('ALL')
                                    }
                                    className={`mt-5 ${secondaryButton}`}
                                >
                                    Show All Requests
                                </button>

                            )}

                    </div>

                )}

            {/* Connection Cards */}
            {!loading &&
                !error &&
                displayedRequests.length > 0 && (

                    <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

                        {displayedRequests.map((request) => {

                            const person =
                                activeTab === 'incoming'
                                    ? {
                                        id: request.senderId,
                                        name: request.senderName,
                                    }
                                    : activeTab === 'outgoing'
                                        ? {
                                            id: request.receiverId,
                                            name: request.receiverName,
                                        }
                                        : getConnectedUser(request)

                            const isProcessing =
                                processingId === request.id

                            return (

                                <article
                                    key={request.id}
                                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                                >

                                    {/* User Information */}
                                    <div className="flex items-start gap-3">

                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xl font-bold text-emerald-700">

                                            {person.name
                                                ?.charAt(0)
                                                .toUpperCase() || '?'}

                                        </div>

                                        <div className="min-w-0 flex-1">

                                            <h3 className="break-words text-lg font-bold">
                                                {person.name}
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">

                                                {activeTab === 'incoming'
                                                    ? 'Received connection request'
                                                    : activeTab === 'outgoing'
                                                        ? 'Sent connection request'
                                                        : 'Carvo Travel Buddy'}

                                            </p>

                                        </div>

                                    </div>

                                    {/* Request Status */}
                                    <div className="mt-4">

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                statusStyles[request.status] ||
                                                'bg-slate-100 text-slate-600'
                                            }`}
                                        >

                                            {request.status === 'ACCEPTED'
                                                ? '✓ Connected'
                                                : request.status === 'PENDING'
                                                    ? '⏳ Pending'
                                                    : 'Declined'}

                                        </span>

                                    </div>

                                    {/* Request Message */}
                                    <div className="mt-4 flex-1 rounded-xl bg-slate-50 p-4">

                                        <p className="text-xs font-semibold uppercase text-slate-500">
                                            Connection Message
                                        </p>

                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">

                                            {request.message ||
                                                'No message provided.'}

                                        </p>

                                    </div>

                                    {/* Request Dates */}
                                    <div className="mt-4 space-y-2 text-xs text-slate-500">

                                        <p>
                                            Requested: {formatDate(request.createdAt)}
                                        </p>

                                        {request.respondedAt && (
                                            <p>
                                                Responded: {formatDate(request.respondedAt)}
                                            </p>
                                        )}

                                    </div>

                                    {/* Request Actions */}
                                    <div className="mt-5 border-t border-slate-100 pt-4">

                                        {activeTab === 'incoming' &&
                                            request.status === 'PENDING' && (

                                                <div className="grid grid-cols-2 gap-3">

                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            respondToRequest(
                                                                request,
                                                                'ACCEPTED'
                                                            )
                                                        }
                                                        className={primaryButton}
                                                    >

                                                        {isProcessing
                                                            ? 'Processing...'
                                                            : '✓ Accept'}

                                                    </button>

                                                    <button
                                                        type="button"
                                                        disabled={busy}
                                                        onClick={() =>
                                                            respondToRequest(
                                                                request,
                                                                'REJECTED'
                                                            )
                                                        }
                                                        className={dangerButton}
                                                    >
                                                        ✕ Reject
                                                    </button>

                                                </div>

                                            )}

                                        {activeTab === 'outgoing' &&
                                            request.status === 'PENDING' && (

                                                <p className="rounded-xl bg-amber-50 p-3 text-center text-sm font-medium text-amber-700">
                                                    ⏳ Awaiting response
                                                </p>

                                            )}

                                        {request.status === 'ACCEPTED' && (

                                            <p className="rounded-xl bg-emerald-50 p-3 text-center text-sm font-semibold text-emerald-700">
                                                ✓ You are connected
                                            </p>

                                        )}

                                        {request.status === 'REJECTED' && (

                                            <p className="rounded-xl bg-slate-100 p-3 text-center text-sm text-slate-500">
                                                Connection request declined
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

export default CommunityConnections
