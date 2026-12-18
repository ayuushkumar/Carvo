
const BASE_URL = 'http://localhost:8080/api/community'

export async function communityRequest(
    endpoint,
    method = 'GET',
    body = null
) {
    const token = localStorage.getItem('carvoToken')

    if (!token) {
        throw new Error('Please log in to access the community.')
    }

    const options = {
        method,
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    }

    if (body !== null) {
        options.body = JSON.stringify(body)
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options)

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        if (response.status === 401) {
            throw new Error('Your session has expired. Please log in again.')
        }

        throw new Error(
            data?.message || `Request failed (${response.status})`
        )
    }

    return data
}
