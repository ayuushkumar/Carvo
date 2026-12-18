
import { useState } from 'react'
import { useConnections } from '../context/ConnectionContext.jsx'

function ConnectButton({ userId, userName }) {

    const {
        loading,
        error: connectionError,
        getConnectionStatus,
        sendConnectionRequest,
        isSending,
        refreshConnections,
    } = useConnections()

    const [showForm, setShowForm] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const status = getConnectionStatus(userId)
    const sending = isSending(userId)

    async function handleSendRequest(event) {

        event.preventDefault()

        if (sending || loading || connectionError || status !== 'NONE') {
            return
        }

        setError('')
        setSuccess('')

        try {

            await sendConnectionRequest(userId, message)

            setShowForm(false)
            setMessage('')

            setSuccess(
                `Connection request sent to ${userName}!`
            )

        } catch (error) {

            setError(error.message)

        }
    }

    return (

        <div className="mt-4 w-full">

            {/* Loading State */}

            {loading && (

                <p className="text-sm text-slate-500">
                    Checking connection status...
                </p>

            )}

            {/* Shared API Error */}

            {connectionError && !loading && (

                <div className="rounded-xl bg-red-50 p-3">

                    <p className="text-sm text-red-600">
                        {connectionError}
                    </p>

                    <button
                        type="button"
                        onClick={refreshConnections}
                        className="mt-2 text-sm font-semibold text-red-700 underline"
                    >
                        Retry
                    </button>

                </div>

            )}

            {/* Action Error */}

            {error && (

                <p
                    role="alert"
                    className="mb-3 rounded-xl bg-red-50 p-3 text-sm text-red-600"
                >
                    {error}
                </p>

            )}

            {/* Success Message */}

            {success && (

                <p
                    role="status"
                    className="mb-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"
                >
                    {success}
                </p>

            )}

            {/* Connection Status */}

            {!loading && !connectionError && (

                <>

                    {/* No Existing Connection */}

                    {status === 'NONE' && (

                        <>

                            {!showForm ? (

                                <button
                                    type="button"
                                    disabled={sending}
                                    onClick={() => {
                                        setShowForm(true)
                                        setError('')
                                        setSuccess('')
                                    }}
                                    className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-50"
                                >
                                    {sending
                                        ? 'Sending Request...'
                                        : '+ Connect'}
                                </button>

                            ) : (

                                <form
                                    onSubmit={handleSendRequest}
                                    className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                                >

                                    <p className="text-sm font-semibold text-slate-700">
                                        Connect with {userName}
                                    </p>

                                    <textarea
                                        value={message}
                                        onChange={(event) =>
                                            setMessage(event.target.value)
                                        }
                                        placeholder="Write a message (optional)"
                                        maxLength={500}
                                        rows={4}
                                        disabled={sending}
                                        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                                    />

                                    <p className="text-right text-xs text-slate-500">
                                        {message.length}/500
                                    </p>

                                    <div className="flex flex-wrap gap-2">

                                        <button
                                            type="submit"
                                            disabled={sending}
                                            className="flex-1 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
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
                                                setMessage('')
                                                setError('')
                                            }}
                                            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                    </div>

                                </form>

                            )}

                        </>

                    )}

                    {/* Pending Outgoing Request */}

                    {status === 'PENDING' && (

                        <div className="rounded-xl bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-700">
                            ⏳ Request Pending
                        </div>

                    )}

                    {/* Incoming Request */}

                    {status === 'INCOMING' && (

                        <div className="rounded-xl bg-blue-50 p-3 text-center">

                            <p className="text-sm font-semibold text-blue-700">
                                Incoming Connection Request
                            </p>

                            <p className="mt-1 text-xs text-blue-600">
                                Open My Connections to accept or reject this request.
                            </p>

                        </div>

                    )}

                    {/* Accepted Connection */}

                    {status === 'ACCEPTED' && (

                        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700">
                            ✓ Connected
                        </div>

                    )}

                    {/* Rejected Connection */}

                    {status === 'REJECTED' && (

                        <div className="rounded-xl bg-slate-100 px-4 py-3 text-center text-sm font-semibold text-slate-600">
                            Connection Request Declined
                        </div>

                    )}

                </>

            )}

        </div>

    )
}

export default ConnectButton
