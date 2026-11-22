import React, { useState, useEffect, useRef } from "react";
import { api } from "../services/api";
import "./HomePage.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

const iconPaths = {
    plus: "M12 5v14M5 12h14",
    arrow: "M5 12h13M13 6l6 6-6 6",
    search: "m21 21-4.35-4.35M10.8 18a7.2 7.2 0 1 1 0-14.4 7.2 7.2 0 0 1 0 14.4Z",
    shield: "M12 3 5 6v5c0 4.55 2.98 8.62 7 10 4.02-1.38 7-5.45 7-10V6l-7-3Zm-3 9 2 2 4-4",
    clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3 2",
    calendar: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm-1 5h16M8 2v4m8-4v4",
    stethoscope: "M6 4v4a4 4 0 0 0 8 0V4M4 4h4M12 4h4m-4 12a4 4 0 1 0 8 0v-1a2 2 0 1 1 2-2 2 2 0 0 1-2 2",
    hospital: "M4 21V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v16M2 21h20M9 21v-4h6v4M8 8h8M12 5v6M9 11h6",
    heart: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z",
    menu: "M4 6h16M4 12h16M4 18h16",
    close: "M6 6l12 12M18 6 6 18",
    phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.2 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z",
    life: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM8 12h8M12 8v8",
    alert: "M12 2L2 22h20L12 2Zm0 7v6m0 2v2",
    location: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z",
};

function Icon({ name, size = 18 }) {
    return (
        <svg className="hms-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={iconPaths[name]} />
        </svg>
    );
}

const actions = [
    { key: "appointment", title: "Book an appointment", sub: "Scheduled at front-desk reception.", icon: "calendar", tone: "mint" },
    { key: "doctors", title: "Meet our doctors", sub: "Specialists across all hospital campuses.", icon: "stethoscope", tone: "plain" },
    { key: "hospitals", title: "Find a hospital", sub: "Care that is closer to home.", icon: "hospital", tone: "plain" },
    { key: "checkup", title: "Start a health checkup", sub: "A simple reset for your wellbeing.", icon: "heart", tone: "coral" },
];

const serviceItems = [
    { num: "01", key: "preventive-health", title: "Preventive health", sub: "Understand what your body needs before it asks loudly.", btn: "Explore care" },
    { num: "02", key: "womens-health", title: "Women's health", sub: "Thoughtful support through every stage and season.", btn: "Explore care" },
    { num: "03", key: "childrens-care", title: "Children's care", sub: "Gentle, expert care for the people you hold closest.", btn: "Explore care" },
    { num: "04", key: "urgent-guidance", title: "Urgent guidance", sub: "Know who to call when waiting is not an option.", btn: "See urgent options" },
];

function HomePage({ onSignIn }) {
    const [mode, setMode] = useState("doctors");
    const [query, setQuery] = useState("");
    const [searched, setSearched] = useState(false);
    const [feedback, setFeedback] = useState("");
    const [emergencyOpen, setEmergencyOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [results, setResults] = useState([]);
    const [resultsLoading, setResultsLoading] = useState(false);
    const [expandedService, setExpandedService] = useState(null);
    const [serviceDoctors, setServiceDoctors] = useState([]);
    const [serviceDoctorsLoading, setServiceDoctorsLoading] = useState(false);

    // Follow-up Doctors Directory State
    const [directoryDoctors, setDirectoryDoctors] = useState([]);
    const [allHospitals, setAllHospitals] = useState([]);
    const [dirDept, setDirDept] = useState("ALL");
    const [dirHospital, setDirHospital] = useState("ALL");
    const [dirQuery, setDirQuery] = useState("");

    // Autocomplete state
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const suggestTimer = useRef(null);
    const searchWrapRef = useRef(null);

    // Emergency form state
    const [emergencyForm, setEmergencyForm] = useState({ name: "", phone: "", address: "" });
    const [emergencyLocation, setEmergencyLocation] = useState(null);
    const [emergencyLocating, setEmergencyLocating] = useState(false);
    const [emergencySubmitting, setEmergencySubmitting] = useState(false);
    const [emergencyResult, setEmergencyResult] = useState(null);

    const notify = (message) => {
        setFeedback(message);
        window.clearTimeout(window.__hmsFeedbackTimer);
        window.__hmsFeedbackTimer = window.setTimeout(() => setFeedback(""), 4200);
    };

    // Load directory doctors & hospitals
    useEffect(() => {
        async function fetchDirectoryData() {
            try {
                const [docs, hosps] = await Promise.all([
                    api.searchDoctors(""),
                    api.searchHospitals(""),
                ]);
                setDirectoryDoctors(Array.isArray(docs) ? docs : []);
                setAllHospitals(Array.isArray(hosps) ? hosps : []);
            } catch {
                // Ignore load error
            }
        }
        fetchDirectoryData();
    }, []);

    // Autocomplete: debounced suggestions
    useEffect(() => {
        if (mode !== "doctors" || query.trim().length === 0) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }
        clearTimeout(suggestTimer.current);
        suggestTimer.current = setTimeout(async () => {
            try {
                const data = await api.suggestDoctors(query.trim());
                setSuggestions(Array.isArray(data) ? data.slice(0, 8) : []);
                setShowSuggestions(true);
            } catch {
                setSuggestions([]);
            }
        }, 300);
        return () => clearTimeout(suggestTimer.current);
    }, [query, mode]);

    // Close suggestions on outside click
    useEffect(() => {
        function handleClick(e) {
            if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const search = async () => {
        setSearched(true);
        setShowSuggestions(false);
        if (!query.trim()) return notify("Add a name, specialty, or hospital to search.");
        setResultsLoading(true);
        try {
            let data;
            if (mode === "doctors") {
                data = await api.searchDoctors(query.trim());
            } else {
                data = await api.searchHospitals(query.trim());
            }
            setResults(Array.isArray(data) ? data : []);
            if (data.length === 0) notify("No results found for " + query.trim() + ".");
        } catch {
            notify("Search failed. Please make sure the backend is running.");
            setResults([]);
        } finally {
            setResultsLoading(false);
        }
    };

    const selectSuggestion = (name) => {
        setQuery(name);
        setShowSuggestions(false);
        setTimeout(() => {
            setSearched(true);
            setResultsLoading(true);
            api.searchDoctors(name).then(data => {
                setResults(Array.isArray(data) ? data : []);
                if (data.length === 0) notify("No results found for " + name + ".");
            }).catch(() => {
                notify("Search failed.");
                setResults([]);
            }).finally(() => setResultsLoading(false));
        }, 50);
    };

    const setSearchMode = (nextMode) => {
        setMode(nextMode);
        setQuery("");
        setSearched(false);
        setResults([]);
        setSuggestions([]);
        setShowSuggestions(false);
    };

    const handleActionCard = (key) => {
        if (key === "doctors") {
            document.getElementById("doctors-directory")?.scrollIntoView({ behavior: "smooth" });
        } else if (key === "hospitals") {
            setSearchMode("hospitals");
            document.getElementById("care-search")?.scrollIntoView({ behavior: "smooth", block: "center" });
            api.searchHospitals("").then(data => {
                setResults(Array.isArray(data) ? data : []);
                setSearched(true);
            });
        } else if (key === "appointment") {
            notify("Appointment bookings are handled exclusively by Hospital Receptionists. Please contact our reception desk.");
        } else if (key === "checkup") {
            notify("Please sign in to start a health checkup.");
            onSignIn();
        }
    };

    const handleServiceClick = async (slug) => {
        if (slug === "urgent-guidance") { openEmergencyModal(); return; }
        if (expandedService === slug) { setExpandedService(null); return; }
        setExpandedService(slug);
        setServiceDoctorsLoading(true);
        try {
            const data = await api.getServiceDoctors(slug);
            setServiceDoctors(Array.isArray(data) ? data : []);
        } catch { setServiceDoctors([]); } finally { setServiceDoctorsLoading(false); }
    };

    // Emergency functions
    const openEmergencyModal = () => {
        setEmergencyOpen(true);
        setEmergencyResult(null);
        setEmergencyForm({ name: "", phone: "", address: "" });
        setEmergencyLocation(null);
    };

    const detectLocation = () => {
        if (!navigator.geolocation) {
            notify("Geolocation is not supported by your browser.");
            return;
        }
        setEmergencyLocating(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setEmergencyLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setEmergencyForm(f => ({
                    ...f,
                    address: `Lat: ${pos.coords.latitude.toFixed(5)}, Lng: ${pos.coords.longitude.toFixed(5)}`
                }));
                setEmergencyLocating(false);
            },
            () => {
                notify("Could not detect location. Please enter manually.");
                setEmergencyLocating(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    const submitEmergency = async () => {
        if (!emergencyForm.name.trim() || !emergencyForm.phone.trim()) {
            notify("Please provide your name and phone number.");
            return;
        }
        setEmergencySubmitting(true);
        try {
            const result = await api.submitEmergency({
                name: emergencyForm.name.trim(),
                phone: emergencyForm.phone.trim(),
                latitude: emergencyLocation?.lat || null,
                longitude: emergencyLocation?.lng || null,
                address: emergencyForm.address.trim() || null,
            });
            setEmergencyResult(result);
        } catch (err) {
            const msg = err?.message || "Failed to submit emergency request. Please call 112 directly.";
            if (msg.toLowerCase().includes("no ambulance")) {
                setEmergencyResult({ noAmbulance: true, message: msg });
            } else {
                notify(msg);
            }
        } finally {
            setEmergencySubmitting(false);
        }
    };

    // Filter Directory Doctors
    const filteredDoctors = directoryDoctors.filter(d => {
        const matchesDept = dirDept === "ALL" || (d.department && d.department.toLowerCase() === dirDept.toLowerCase());
        const matchesHosp = dirHospital === "ALL" ||
            (d.hospitalId && String(d.hospitalId) === String(dirHospital)) ||
            (d.hospitalName && d.hospitalName.toLowerCase().includes(dirHospital.toLowerCase()));
        const q = dirQuery.toLowerCase().trim();
        const matchesText = !q ||
            (d.name && d.name.toLowerCase().includes(q)) ||
            (d.department && d.department.toLowerCase().includes(q)) ||
            (d.hospitalName && d.hospitalName.toLowerCase().includes(q));
        return matchesDept && matchesHosp && matchesText;
    });

    const departmentsList = [
        "Cardiologist",
        "Neurologist",
        "Gynecologist",
        "Pediatrician",
        "General Physician",
        "Preventive Medicine",
        "Emergency Medicine",
    ];

    return (
        <div className="hms-home">
            <div className="hms-topline">
                <div className="hms-container hms-topline-inner">
                    <span>Care that stays close, wherever you are.</span>
                    <button className="hms-emergency-btn" onClick={openEmergencyModal} title="Emergency access">
                        <span className="hms-emergency-glow"><Icon name="plus" size={10} /></span>Emergency
                    </button>
                </div>
            </div>

            <header className="hms-nav">
                <div className="hms-container hms-nav-inner">
                    <a className="hms-brand" href="#top" aria-label="Total Care home">
                        <span className="hms-brand-mark"><Icon name="plus" size={18} /></span>
                        <span>Total <span>Care</span></span>
                    </a>
                    <nav className={mobileOpen ? "hms-nav-links open" : "hms-nav-links"}>
                        <a href="#care-options" onClick={() => setMobileOpen(false)}>Find care</a>
                        <a href="#doctors-directory" onClick={() => setMobileOpen(false)}>Doctors &amp; Campuses</a>
                        <a href="#services" onClick={() => setMobileOpen(false)}>Services</a>
                        <a href="#why-total-care" onClick={() => setMobileOpen(false)}>Why Total Care</a>
                        <a href="#footer" onClick={() => setMobileOpen(false)}>Support</a>
                    </nav>
                    <div className="hms-nav-actions">
                        <button className="hms-signin" onClick={onSignIn}>Sign in</button>
                        <button className="hms-menu" onClick={() => setMobileOpen((open) => !open)} aria-label="Toggle navigation">
                            <Icon name={mobileOpen ? "close" : "menu"} size={20} />
                        </button>
                    </div>
                </div>
            </header>

            <main id="top">
                {/* Hero Section */}
                <section className="hms-hero">
                    <div className="hms-container hms-hero-inner">
                        <div className="hms-hero-copy">
                            <div className="hms-eyebrow"><span className="hms-dot" />Your health, held with care</div>
                            <h1>The right care starts <em>here.</em></h1>
                            <p>Find trusted clinicians, nearby hospital campuses, and your next step in care &mdash; without the maze.</p>
                            <div className="hms-meta">
                                <span><Icon name="shield" size={15} />Verified care teams</span>
                                <span><Icon name="clock" size={15} />Open 24 hours</span>
                            </div>
                        </div>

                        <div className="hms-search-panel" id="care-search">
                            <div className="hms-search-tabs">
                                <button className={mode === "doctors" ? "active" : ""} onClick={() => setSearchMode("doctors")}>Find a doctor</button>
                                <button className={mode === "hospitals" ? "active" : ""} onClick={() => setSearchMode("hospitals")}>Find a hospital</button>
                            </div>
                            <label htmlFor="hms-care-search">
                                Search {mode === "doctors" ? "doctors, specialties, or hospital campus" : "hospitals, cities, or services"}
                            </label>

                            <div className="hms-search-row" ref={searchWrapRef}>
                                <div className="hms-input-wrap">
                                    <Icon name="search" size={17} />
                                    <input
                                        id="hms-care-search"
                                        value={query}
                                        onChange={(e) => { setQuery(e.target.value); setSearched(false); setResults([]); }}
                                        onKeyDown={(e) => { if (e.key === "Enter") search(); }}
                                        onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                                        placeholder={mode === "doctors" ? "Try Dr. Rahul, Cardiologist, or Central Hospital" : "Try Kolkata or womens care"}
                                        type="search"
                                        autoComplete="off"
                                    />
                                    {/* Autocomplete dropdown with Hospital Tag */}
                                    {showSuggestions && suggestions.length > 0 && mode === "doctors" && (
                                        <div className="hms-autocomplete">
                                            {suggestions.map(s => (
                                                <button
                                                    key={s.id}
                                                    className="hms-autocomplete__item"
                                                    onMouseDown={(e) => { e.preventDefault(); selectSuggestion(s.name); }}
                                                >
                                                    <Icon name="stethoscope" size={14} />
                                                    <div style={{display: "flex", flexDirection: "column", textAlign: "left"}}>
                                                        <span>{s.name}</span>
                                                        <small style={{fontSize: "11px", color: "var(--hms-muted)"}}>
                                                            {s.department} {s.hospitalName ? `• ${s.hospitalName}` : ""}
                                                        </small>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <button className="hms-search-button" onClick={search} disabled={resultsLoading}>
                                    {resultsLoading ? "Searching..." : "Search"} <Icon name="arrow" size={15} />
                                </button>
                            </div>

                            <div className="hms-search-note">
                                <span>&#x2316;</span>Search across all Total Care hospital campuses
                            </div>

                            {/* Search Results Display */}
                            {searched && results.length > 0 && (
                                <div className="hms-search-results">
                                    {mode === "doctors" ? (
                                        <>
                                            {results.map((doc) => (
                                                <div key={doc.id} className="hms-result-card">
                                                    <div className="hms-result-icon"><Icon name="stethoscope" size={15} /></div>
                                                    <div className="hms-result-info">
                                                        <strong>{doc.name}</strong>
                                                        <span>{doc.department} &middot; {doc.degree} &middot; {doc.yearsOfExperience} yrs exp</span>
                                                        <span style={{color: "#0284c7", fontSize: "11px", fontWeight: 700, marginTop: "2px", display: "block"}}>
                                                            🏥 {doc.hospitalName || "Total Care Central Hospital"} {doc.hospitalCity ? `(${doc.hospitalCity})` : ""}
                                                        </span>
                                                    </div>

                                                </div>
                                            ))}
                                            <div style={{padding: "8px", textAlign: "center"}}>
                                                <a
                                                    href="#doctors-directory"
                                                    style={{fontSize: "12px", color: "#0284c7", fontWeight: 700, textDecoration: "none"}}
                                                >
                                                    Browse All Doctors in Directory with Campus Filters &darr;
                                                </a>
                                            </div>
                                        </>
                                    ) : (
                                        results.map((h) => (
                                            <div key={h.id} className="hms-result-card">
                                                <div className="hms-result-icon"><Icon name="hospital" size={15} /></div>
                                                <div className="hms-result-info">
                                                    <strong>{h.name}</strong>
                                                    <span>{h.address}, {h.city} &middot; {h.phone}</span>
                                                    <span className="hms-result-tags">{h.departments}</span>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {searched && !resultsLoading && results.length === 0 && query.trim() && (
                                <div className="hms-result">
                                    <div className="hms-result-icon"><Icon name="search" size={15} /></div>
                                    <div>
                                        <strong>No {mode} found for &quot;{query.trim()}&quot;</strong>
                                        <span>Try a different search term or check all campuses below.</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* Action Cards */}
                <section className="hms-actions hms-container" id="care-options">
                    <div className="hms-section-kicker">
                        <h2>How can we help today?</h2>
                        <p>One clear step at a time.</p>
                    </div>
                    <div className="hms-action-grid">
                        {actions.map((action) => (
                            <button key={action.key} className={"hms-action-card " + action.tone} onClick={() => handleActionCard(action.key)}>
                                <span className="hms-action-icon"><Icon name={action.icon} size={18} /></span>
                                <span className="hms-action-copy">
                                    <strong>{action.title}</strong>
                                    <small>{action.sub}</small>
                                </span>
                                <Icon name="arrow" size={17} />
                            </button>
                        ))}
                    </div>
                </section>

                {/* Requirement 2 & 3: Follow-up Doctors Directory with Department & Hospital Filters */}
                <section className="hms-doctors-directory-section hms-container" id="doctors-directory">
                    <div className="hms-dir-header">
                        <div className="hms-eyebrow dark"><span className="hms-dot" />Specialists &amp; Campus Network</div>
                        <h2>Our Medical Staff &amp; Doctors Directory</h2>
                        <p>Explore all practicing clinicians, their department specialties, and their assigned hospital campuses with live filtering.</p>
                    </div>

                    {/* Filter Bar */}
                    <div className="hms-dir-filters">
                        <div className="hms-dir-search-wrap">
                            <span className="hms-dir-search-icon"><Icon name="search" size={16} /></span>
                            <input
                                type="text"
                                placeholder="Search by doctor name or specialty..."
                                value={dirQuery}
                                onChange={e => setDirQuery(e.target.value)}
                            />
                        </div>

                        <select
                            className="hms-dir-select"
                            value={dirDept}
                            onChange={e => setDirDept(e.target.value)}
                        >
                            <option value="ALL">All Departments</option>
                            {departmentsList.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>

                        <select
                            className="hms-dir-select"
                            value={dirHospital}
                            onChange={e => setDirHospital(e.target.value)}
                        >
                            <option value="ALL">All Hospital Campuses</option>
                            {allHospitals.map(h => (
                                <option key={h.id} value={h.name}>{h.name} ({h.city})</option>
                            ))}
                        </select>

                        <span className="hms-dir-count-badge">
                            {filteredDoctors.length} {filteredDoctors.length === 1 ? "Doctor" : "Doctors"}
                        </span>
                    </div>

                    {/* Doctors Grid with WhatsApp default profile picture */}
                    {filteredDoctors.length === 0 ? (
                        <div style={{padding: "40px", textAlign: "center", background: "#ffffff", borderRadius: "16px", border: "1px solid var(--hms-line)"}}>
                            <Icon name="search" size={32} />
                            <h3 style={{margin: "12px 0 6px", color: "var(--hms-ink)"}}>No doctors match this filter</h3>
                            <p style={{color: "var(--hms-muted)", fontSize: "14px"}}>Try selecting a different specialty or hospital campus.</p>
                        </div>
                    ) : (
                        <div className="hms-dir-grid">
                            {filteredDoctors.map(doc => (
                                <div key={doc.id} className="hms-doc-card">
                                    <div className="hms-doc-avatar-wrap">
                                        {doc.profilePicUrl ? (
                                            <img
                                                src={`${API_BASE}${doc.profilePicUrl}`}
                                                alt={doc.name}
                                                className="hms-doc-avatar-img"
                                            />
                                        ) : (
                                            /* WhatsApp Style Default Profile Avatar */
                                            <div className="hms-whatsapp-avatar" title="Default Profile Photo">
                                                <svg viewBox="0 0 24 24" width="48" height="48">
                                                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                                </svg>
                                            </div>
                                        )}
                                    </div>

                                    <h3 className="hms-doc-name">{doc.name}</h3>
                                    <span className="hms-doc-dept-badge">{doc.department}</span>

                                    <div className="hms-doc-details">
                                        <span><strong>Degree:</strong> {doc.degree}</span> &bull; <span><strong>Exp:</strong> {doc.yearsOfExperience} yrs</span>
                                    </div>

                                    <div className="hms-doc-campus-tag">
                                        <Icon name="hospital" size={14} />
                                        <span>{doc.hospitalName || "Total Care Central Hospital"} {doc.hospitalCity ? `(${doc.hospitalCity})` : ""}</span>
                                    </div>

                                    <span className="hms-doc-book-hint">
                                        Bookings managed by Front-Desk Reception
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Services Section */}
                <section className="hms-services hms-container" id="services">
                    <div className="hms-service-layout">
                        <div>
                            <div className="hms-eyebrow dark"><span className="hms-dot" />Here when it matters</div>
                            <h2>More ways to care for yourself.</h2>
                            <p>Small moments of support can change the shape of a whole health journey.</p>
                        </div>
                        <div className="hms-service-list">
                            {serviceItems.map((svc) => (
                                <div key={svc.key}>
                                    <article>
                                        <span>{svc.num}</span>
                                        <div>
                                            <h3>{svc.title}</h3>
                                            <p>{svc.sub}</p>
                                            <button onClick={() => handleServiceClick(svc.key)}>
                                                {svc.btn} <Icon name="arrow" size={13} />
                                            </button>
                                        </div>
                                    </article>
                                    {expandedService === svc.key && (
                                        <div className="hms-service-doctors">
                                            {serviceDoctorsLoading ? (
                                                <p className="hms-muted">Loading doctors...</p>
                                            ) : serviceDoctors.length === 0 ? (
                                                <p className="hms-muted">No doctors currently available in this specialty. Add doctors via the Admin dashboard.</p>
                                            ) : (
                                                serviceDoctors.map((doc) => (
                                                    <div key={doc.id} className="hms-service-doctor-card">
                                                        <Icon name="stethoscope" size={15} />
                                                        <div>
                                                            <strong>{doc.name}</strong>
                                                            <span>{doc.department} &middot; {doc.degree} &middot; {doc.yearsOfExperience} yrs</span>
                                                            <span style={{color: "#0284c7", fontSize: "11px", fontWeight: 600, display: "block"}}>
                                                                🏥 {doc.hospitalName || "Total Care Central Hospital"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Story Section */}
                <section className="hms-story" id="why-total-care">
                    <div className="hms-container hms-story-grid">
                        <div>
                            <div className="hms-eyebrow dark"><span className="hms-dot" />A calmer way through care</div>
                            <h2>Care feels better when it feels human.</h2>
                            <p>From the first question to the follow-up that matters, Total Care brings your care journey into focus. The important details are easy to find, and the people behind them are never far away.</p>
                            <button className="hms-text-link" onClick={() => notify("Our care philosophy is ready for the full story page.")}>
                                See how Total Care works <Icon name="arrow" size={15} />
                            </button>
                        </div>
                        <div className="hms-care-visual">
                            <div className="hms-visual-back" />
                            <div className="hms-visual-main">
                                <div className="hms-visual-label">Care plan / 01</div>
                                <h3>A clear next step</h3>
                                <p>Your appointment, care team, and helpful reminders &mdash; together.</p>
                                <div className="hms-visual-lines"><i /><i /><i /></div>
                            </div>
                            <div className="hms-visual-bottom">
                                <span>Your care team</span>
                                <strong>Always in your corner.</strong>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="hms-footer" id="footer">
                <div className="hms-container hms-footer-inner">
                    <a className="hms-brand" href="#top">
                        <span className="hms-brand-mark"><Icon name="plus" size={18} /></span>
                        <span>Total <span>Care</span></span>
                    </a>
                    <small>Patient-first care, connected across all hospital campuses.</small>
                    <div>
                        <button onClick={() => notify("Support is ready to connect to the Total Care help desk.")}>Contact support</button>
                        <button onClick={() => notify("Privacy information will be provided by the existing product shell.")}>Privacy</button>
                    </div>
                </div>
            </footer>

            {feedback && (
                <div className="hms-toast" role="status">
                    <Icon name="heart" size={16} />
                    <span>{feedback}</span>
                    <button onClick={() => setFeedback("")}><Icon name="close" size={14} /></button>
                </div>
            )}

            {/* Emergency Modal — Ambulance Dispatch */}
            {emergencyOpen && (
                <div className="hms-modal-backdrop" onClick={() => setEmergencyOpen(false)}>
                    <div className="hms-modal hms-emergency-modal" role="dialog" aria-modal="true" aria-labelledby="hms-emergency-heading" onClick={(e) => e.stopPropagation()}>
                        <div className="hms-modal-top">
                            <span className="hms-modal-icon" style={{background: "linear-gradient(135deg, #ef4444, #dc2626)"}}><Icon name="life" size={21} /></span>
                            <button onClick={() => setEmergencyOpen(false)} aria-label="Close"><Icon name="close" size={20} /></button>
                        </div>

                        {emergencyResult ? (
                            emergencyResult.noAmbulance ? (
                                <div className="hms-emergency-success" style={{textAlign: "center", padding: "2rem 1.5rem"}}>
                                    <div style={{fontSize: "3rem", marginBottom: "0.5rem"}}>⚠️</div>
                                    <h2 style={{color: "#dc2626", margin: "0.5rem 0"}}>No Ambulances Available</h2>
                                    <p style={{color: "#991b1b", margin: "0.75rem 0"}}>{emergencyResult.message}</p>
                                    <p style={{fontWeight: 700, fontSize: "1.1rem", color: "#0f172a", margin: "1rem 0"}}>
                                        Please call <span style={{color: "#dc2626"}}>112</span> directly for emergency assistance.
                                    </p>
                                    <button className="hms-emergency-close-btn" onClick={() => setEmergencyOpen(false)}>Close</button>
                                </div>
                            ) : (
                            <div className="hms-emergency-success">
                                <div className="hms-emergency-success__icon">&#128657;</div>
                                <h2>{emergencyResult.vehicleNumber ? "Ambulance Dispatched!" : "Emergency Request Received!"}</h2>
                                <p>{emergencyResult.message}</p>
                                {(emergencyResult.ambulanceNumber || emergencyResult.vehicleNumber) ? (
                                    <div className="hms-emergency-success__detail">
                                        <strong>Assigned Ambulance:</strong> 🚑 {emergencyResult.ambulanceNumber || emergencyResult.vehicleNumber}
                                    </div>
                                ) : (
                                    <div className="hms-emergency-success__detail">
                                        <strong>Dispatch Coordination:</strong> Hospital Receptionist Assigning Ambulance Unit
                                    </div>
                                )}
                                <div className="hms-emergency-success__detail">
                                    <strong>Status:</strong> {emergencyResult.estimatedArrival || "Coordinating Dispatch"}
                                </div>
                                <div className="hms-emergency-success__detail">
                                    <strong>Request ID:</strong> #{emergencyResult.requestId}
                                </div>
                                <button className="hms-emergency-close-btn" onClick={() => setEmergencyOpen(false)}>Close</button>
                            </div>
                            )
                        ) : (
                            <>
                                <h2 id="hms-emergency-heading">Emergency Ambulance Request</h2>
                                <p>Fill in your details and we will dispatch an ambulance to your location immediately.</p>

                                <div className="hms-emergency-form">
                                    <div className="hms-emergency-field">
                                        <label>Your Location</label>
                                        <div className="hms-emergency-location-row">
                                            <input
                                                type="text"
                                                value={emergencyForm.address}
                                                onChange={(e) => setEmergencyForm({...emergencyForm, address: e.target.value})}
                                                placeholder="Enter your address or detect automatically"
                                            />
                                            <button type="button" className="hms-detect-btn" onClick={detectLocation} disabled={emergencyLocating}>
                                                <Icon name="location" size={16} />
                                                {emergencyLocating ? "Detecting..." : "Detect"}
                                            </button>
                                        </div>
                                        {emergencyLocation && (
                                            <small className="hms-location-detected">
                                                &#x2713; Location detected ({emergencyLocation.lat.toFixed(4)}, {emergencyLocation.lng.toFixed(4)})
                                            </small>
                                        )}
                                    </div>

                                    <div className="hms-emergency-field">
                                        <label>Your Name</label>
                                        <input
                                            type="text"
                                            value={emergencyForm.name}
                                            onChange={(e) => setEmergencyForm({...emergencyForm, name: e.target.value})}
                                            placeholder="Enter your full name"
                                        />
                                    </div>

                                    <div className="hms-emergency-field">
                                        <label>Phone Number</label>
                                        <input
                                            type="tel"
                                            value={emergencyForm.phone}
                                            onChange={(e) => setEmergencyForm({...emergencyForm, phone: e.target.value})}
                                            placeholder="Enter your phone number"
                                        />
                                    </div>

                                    <button className="hms-emergency-submit" onClick={submitEmergency} disabled={emergencySubmitting}>
                                        {emergencySubmitting ? "Dispatching..." : "Send Ambulance Now"}
                                    </button>

                                    <p className="hms-emergency-note">
                                        <Icon name="phone" size={14} /> For immediate danger, call <strong>112</strong> or your local emergency number.
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default HomePage;