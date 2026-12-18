
import { useState, useEffect } from 'react'
import { communityRequest } from '../services/communityApi'

function ConnectButton({ userId, userName }) {

    const [status, setStatus] = useState(null)
    const [loading, setLoading] = useState(true)
    const [sending, setSending] = useState(false)

    const [showForm, setShowForm] = useState(false)
    const [message, setMessage] = useState('')

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Check existing connection status
    useEffect(() => {

        let active = true

        async function checkConnectionStatus() {

            setLoading(true)
            setError('')
            setStatus(null)

            try {
                const [incoming, outgoing] = await Promise.all([
                    communityRequest('/connections/incoming'),
                    communityRequest('/connections/outgoing'),
                ])

                if (!active) return

                const outgoingRequest = outgoing.find(
                    (request) => request.receiverId === userId
                )

                const incomingRequest = incoming.find(
                    (request) => request.senderId === userId
                )

                if (outgoingRequest) {

                    setStatus(outgoingRequest.status)

                } else if (incomingRequest) {

                    if (incomingRequest.status === 'PENDING') {
                        setStatus('INCOMING')
                    } else {
                        setStatus(incomingRequest.status)
                    }

                } else {

                    setStatus('NONE')

                }

            } catch (error) {

                if (active) {
                    setError(error.message)
                }

            } finally {

                if (active) {
                    setLoading(false)
                }

            }
        }

        checkConnectionStatus()

        return () => {
            active = false
        }

    }, [userId])

    // Send connection request
    async function sendConnectionRequest(event) {

        event.preventDefault()

        if (sending || status !== 'NONE') return

        setError('')
        setSuccess('')
        setSending(true)

        try {

            const response = await communityRequest(
                '/connections',
                'POST',
                {
                    receiverId: userId,
                    message: message.trim(),
                }
            )

            setStatus(response.status || 'PENDING')
            setShowForm(false)
            setMessage('')

            setSuccess(
                `Connection request sent to ${userName}!`
            )

        } catch (error) {

            setError(error.message)

        } finally {

            setSending(false)

        }
    }

    return (
        <div className="mt-4 w-full">

            {/* Loading */}
            {loading && (
                <p className="text-sm text-slate-500">
                    Checking connection status...
                </p>
            )}

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="mb-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {/* Success */}
            {success && (
                <div
                    role="status"
                    className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
                >
                    {success}
                </div>
            )}

            {/* Connect Button */}
            {!loading && status === 'NONE' && !showForm && (
                <button
                    type="button"
                    onClick={() => {
                        setShowForm(true)
                        setError('')
                    }}
                    className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                    + Connect
                </button>
            )}

            {/* Connection Request Form */}
            {!loading && status === 'NONE' && showForm && (
                <form
                    onSubmit={sendConnectionRequest}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >

                    <h4 className="font-bold text-slate-900">
                        Connect with {userName}
                    </h4>

                    <p className="mt-2 text-xs text-slate-500">
                        Introduce yourself and explain why
                        you would like to connect.
                    </p>

                    <textarea
                        aria-label="Connection request message"
                        value={message}
                        onChange={(event) =>
                            setMessage(event.target.value)
                        }
                        placeholder="Hey! Would you like to be my travel buddy?"
                        maxLength={500}
                        rows={4}
                        disabled={sending}
                        className="mt-4 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                    />

                    <p className="mt-1 text-right text-xs text-slate-500">
                        {message.length}/500
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">

                        <button
                            type="submit"
                            disabled={sending}
                            className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                            {sending
                                ? 'Sending...'
                                : 'Send Request'}
                        </button>

                        <button
                            type="button"
                            disabled={sending}
                            onClick={() => {
                                setShowForm(false)
                                setError('')
                            }}
                            className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                    </div>

                </form>
            )}

            {/* Outgoing Pending Request */}
            {!loading && status === 'PENDING' && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-700">
                    ⏳ Request Pending
                </div>
            )}

            {/* Incoming Request */}
            {!loading && status === 'INCOMING' && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-center">

                    <p className="text-sm font-semibold text-blue-700">
                        Incoming Connection Request
                    </p>

                    <p className="mt-1 text-xs text-blue-600">
                        Open My Connections to accept or reject this request.
                    </p>

                </div>
            )}

            {/* Accepted Connection */}
            {!loading && status === 'ACCEPTED' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700">
                    ✓ Connected
                </div>
            )}

            {/* Rejected Connection */}
            {!loading && status === 'REJECTED' && (
                <div className="rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-500">
                    Connection Request Declined
                </div>
            )}

        </div>
    )
}

export default ConnectButton
