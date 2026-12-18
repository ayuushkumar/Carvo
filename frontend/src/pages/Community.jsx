
import { useState } from 'react'
import { Link } from 'react-router-dom'

function Community() {
    const [activeTab, setActiveTab] = useState('buddies')

    const tabs = [
        { id: 'buddies', label: 'Travel Buddies', icon: '🤝' },
        { id: 'groups', label: 'Community Groups', icon: '👥' },
        { id: 'connections', label: 'My Connections', icon: '🔗' },
    ]

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">

            {/* Navigation */}
            <header className="border-b border-slate-200 bg-white">
                <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
                    <Link to="/" className="text-2xl font-bold text-emerald-700">
                        carvo.
                    </Link>

                    <div className="flex flex-wrap items-center gap-5">
                        <Link to="/rides" className="text-sm font-medium hover:text-emerald-600">
                            Find a Ride
                        </Link>

                        <Link to="/my-rides" className="text-sm font-medium hover:text-emerald-600">
                            My Rides
                        </Link>

                        <Link to="/community" className="text-sm font-semibold text-emerald-700">
                            Community
                        </Link>

                        <Link to="/profile" className="text-sm font-medium hover:text-emerald-600">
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

                {/* Navigation Tabs */}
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

                {/* Travel Buddies */}
                {activeTab === 'buddies' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold">
                            Find Travel Buddies
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Discover people travelling to similar destinations.
                        </p>

                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                            <div className="text-5xl">🤝</div>

                            <h3 className="mt-4 text-xl font-bold">
                                Your next travel buddy awaits
                            </h3>

                            <p className="mt-2 text-slate-500">
                                Travel plan discovery will be connected shortly.
                            </p>
                        </div>
                    </section>
                )}

                {/* Community Groups */}
                {activeTab === 'groups' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold">
                            Community Groups
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Discover college, city and route-based communities.
                        </p>

                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                            <div className="text-5xl">👥</div>

                            <h3 className="mt-4 text-xl font-bold">
                                Find your community
                            </h3>

                            <p className="mt-2 text-slate-500">
                                Group discovery will be connected shortly.
                            </p>
                        </div>
                    </section>
                )}

                {/* Connections */}
                {activeTab === 'connections' && (
                    <section className="mt-8">
                        <h2 className="text-2xl font-bold">
                            My Connections
                        </h2>

                        <p className="mt-2 text-slate-600">
                            Manage your travel buddies and connection requests.
                        </p>

                        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center">
                            <div className="text-5xl">🔗</div>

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
