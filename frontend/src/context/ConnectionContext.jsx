
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef,
    useCallback,
} from 'react'

import { communityRequest } from '../services/communityApi'

const ConnectionContext = createContext(null)

export function ConnectionProvider({ children }) {

    // Shared connection data
    const [incoming, setIncoming] = useState([])
    const [outgoing, setOutgoing] = useState([])

    // Loading and error states
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Track users receiving a request
    const [sendingIds, setSendingIds] = useState([])

    const sendingRef = useRef(new Set())
    const refreshRef = useRef(null)

    // Fetch connection data only once per refresh
    const refreshConnections = useCallback(async () => {

        if (refreshRef.current) {
            return refreshRef.current
        }

        setLoading(true)
        setError('')

        const request = Promise.all([
            communityRequest('/connections/incoming'),
            communityRequest('/connections/outgoing'),
        ])
            .then(([received, sent]) => {

                setIncoming(received)
                setOutgoing(sent)

            })
            .catch((error) => {

                setError(error.message)

            })
            .finally(() => {

                setLoading(false)
                refreshRef.current = null

            })

        refreshRef.current = request

        return request

    }, [])

    // Load connections when the provider opens
    useEffect(() => {

        refreshConnections()

    }, [refreshConnections])

    // Get connection status for a particular user
    function getConnectionStatus(userId) {

        const outgoingRequest = outgoing.find(
            (request) => request.receiverId === userId
        )

        if (outgoingRequest) {
            return outgoingRequest.status
        }

        const incomingRequest = incoming.find(
            (request) => request.senderId === userId
        )

        if (incomingRequest) {

            return incomingRequest.status === 'PENDING'
                ? 'INCOMING'
                : incomingRequest.status

        }

        return 'NONE'
    }

    // Check whether a request is being sent
    function isSending(userId) {

        return sendingIds.includes(userId)

    }

    // Send a connection request
    async function sendConnectionRequest(userId, message) {

        if (loading || error) {

            throw new Error(
                'Connection data is unavailable. Please refresh.'
            )

        }

        if (sendingRef.current.has(userId)) {

            throw new Error(
                'A connection request is already being sent.'
            )

        }

        if (getConnectionStatus(userId) !== 'NONE') {

            throw new Error(
                'A connection request already exists.'
            )

        }

        sendingRef.current.add(userId)

        setSendingIds((previous) => [
            ...previous,
            userId,
        ])

        try {

            const response = await communityRequest(
                '/connections',
                'POST',
                {
                    receiverId: userId,
                    message: message.trim(),
                }
            )

            // Update shared data immediately
            setOutgoing((previous) => [

                response,

                ...previous.filter(
                    (request) =>
                        request.receiverId !== userId
                ),

            ])

            return response

        } finally {

            sendingRef.current.delete(userId)

            setSendingIds((previous) =>
                previous.filter((id) => id !== userId)
            )

        }
    }

    return (

        <ConnectionContext.Provider
            value={{
                incoming,
                outgoing,
                loading,
                error,
                refreshConnections,
                getConnectionStatus,
                sendConnectionRequest,
                isSending,
            }}
        >

            {children}

        </ConnectionContext.Provider>

    )
}

// Custom hook for accessing shared connection data
export function useConnections() {

    const context = useContext(ConnectionContext)

    if (!context) {

        throw new Error(
            'useConnections must be used inside ConnectionProvider.'
        )

    }

    return context
}
