import React, { useState } from "react";
    import { api } from "../services/api";
    import "./HomePage.css";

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
    };

    function Icon({ name, size = 18 }) {
      return <svg className="hms-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]} /></svg>;
    }

    const actions = [
      { key: "appointment", title: "Book an appointment", sub: "Choose a time that works for you.", icon: "calendar", tone: "mint" },
      { key: "doctors", title: "Meet our doctors", sub: "Specialists who listen first.", icon: "stethoscope", tone: "plain" },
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

      const notify = (message) => {
          setFeedback(message);
          window.clearTimeout(window.__hmsFeedbackTimer);
          window.__hmsFeedbackTimer = window.setTimeout(() => setFeedback(""), 4200);
      };

      const search = async () => {
          setSearched(true);
          if (!query.trim()) return notify("Add a name, specialty, or city to search.");
          setResultsLoading(true);
          try {
              let data;
              if (mode === "doctors") {
                  data = await api.searchDoctors(query.trim());
              } else {
                  data = await api.searchHospitals(query.trim());
              }
              setResults(Array.isArray(data) ? data : []);
              if (data.length === 0) notify('No results found for ' + query.trim() + '.');
          } catch {
              notify("Search failed. Please make sure the backend is running.");
              setResults([]);
          } finally {
              setResultsLoading(false);
          }
      };

      const setSearchMode = (nextMode) => { setMode(nextMode); setQuery(""); setSearched(false); setResults([]); };
      const focusSearch = (nextMode) => { setSearchMode(nextMode); document.getElementById("care-search")?.scrollIntoView({ behavior: "smooth", block: "center" }); };

      const loadAllDoctors = async () => {
          focusSearch("doctors");
          setResultsLoading(true);
          setSearched(true);
          try {
              const data = await api.searchDoctors("");
              setResults(Array.isArray(data) ? data : []);
          } catch { setResults([]); } finally { setResultsLoading(false); }
      };

      const loadAllHospitals = async () => {
          focusSearch("hospitals");
          setResultsLoading(true);
          setSearched(true);
          try {
              const data = await api.searchHospitals("");
              setResults(Array.isArray(data) ? data : []);
          } catch { setResults([]); } finally { setResultsLoading(false); }
      };

      const handleActionCard = (key) => {
          if (key === "doctors") loadAllDoctors();
          else if (key === "hospitals") loadAllHospitals();
          else if (key === "appointment") { notify("Please sign in to book an appointment."); onSignIn(); }
          else if (key === "checkup") { notify("Please sign in to start a health checkup."); onSignIn(); }
      };

      const handleServiceClick = async (slug) => {
          if (slug === "urgent-guidance") { setEmergencyOpen(true); return; }
          if (expandedService === slug) { setExpandedService(null); return; }
          setExpandedService(slug);
          setServiceDoctorsLoading(true);
          try {
              const data = await api.getServiceDoctors(slug);
              setServiceDoctors(Array.isArray(data) ? data : []);
          } catch { setServiceDoctors([]); } finally { setServiceDoctorsLoading(false); }
      };

      return <div className="hms-home">
          <div className="hms-topline"><div className="hms-container hms-topline-inner"><span>Care that stays close, wherever you are.</span><button className="hms-emergency-btn" onClick={() => setEmergencyOpen(true)} title="Emergency access"><span className="hms-emergency-glow"><Icon name="plus" size={10} /></span>Emergency</button></div></div>
          <header className="hms-nav"><div className="hms-container hms-nav-inner"><a className="hms-brand" href="#top" aria-label="Total Care home"><span className="hms-brand-mark"><Icon name="plus" size={18} /></span><span>Total <span>Care</span></span></a><nav className={mobileOpen ? "hms-nav-links open" : "hms-nav-links"}><a href="#care-options" onClick={() => setMobileOpen(false)}>Find care</a><a href="#why-total-care" onClick={() => setMobileOpen(false)}>Why Total Care</a><a href="#services" onClick={() => setMobileOpen(false)}>Services</a><a href="#footer" onClick={() => setMobileOpen(false)}>Support</a></nav><div className="hms-nav-actions"><button className="hms-signin" onClick={onSignIn}>Sign in</button><button className="hms-menu" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? "Close navigation" : "Open navigation"}><Icon name={mobileOpen ? "close" : "menu"} size={20} /></button></div></div></header>
          <main id="top">
              <section className="hms-hero"><div className="hms-container hms-hero-inner"><div className="hms-hero-copy"><div className="hms-eyebrow"><span className="hms-dot" />Your health, held with care</div><h1>The right care starts <em>here.</em></h1><p>Find trusted clinicians, nearby hospitals, and your next step in care — without the maze.</p><div className="hms-meta"><span><Icon name="shield" size={15} />Verified care teams</span><span><Icon name="clock" size={15} />Open 24 hours</span></div></div><div className="hms-search-panel" id="care-search"><div className="hms-search-tabs"><button className={mode === "doctors" ? "active" : ""} onClick={() => setSearchMode("doctors")}>Find a doctor</button><button className={mode === "hospitals" ? "active" : ""} onClick={() => setSearchMode("hospitals")}>Find a hospital</button></div><label htmlFor="hms-care-search">Search {mode === "doctors" ? "doctors, specialties, or symptoms" : "hospitals, cities, or services"}</label><div className="hms-search-row"><div className="hms-input-wrap"><Icon name="search" size={17} /><input id="hms-care-search" value={query} onChange={(event) => { setQuery(event.target.value); setSearched(false); setResults([]); }} onKeyDown={(event) => event.key === "Enter" && search()} placeholder={mode === "doctors" ? 'Try heart care or Dr. Rahul' : 'Try Kolkata or womens care'} type="search" /></div><button className="hms-search-button" onClick={search} disabled={resultsLoading}>{resultsLoading ? "Searching..." : "Search"} <Icon name="arrow" size={15} /></button></div><div className="hms-search-note"><span>⌖</span>Search across the Total Care network</div>
              {searched && results.length > 0 && <div className="hms-search-results">{mode === "doctors" ? results.map((doc) => <div key={doc.id} className="hms-result-card"><div className="hms-result-icon"><Icon name="stethoscope" size={15} /></div><div className="hms-result-info"><strong>{doc.name}</strong><span>{doc.department} · {doc.degree} · {doc.yearsOfExperience} yrs exp</span></div><button onClick={() => { notify("Please sign in to book with " + doc.name + "."); onSignIn(); }}>Book</button></div>) : results.map((h) => <div key={h.id} className="hms-result-card"><div className="hms-result-icon"><Icon name="hospital" size={15} /></div><div className="hms-result-info"><strong>{h.name}</strong><span>{h.address}, {h.city} · {h.phone}</span><span className="hms-result-tags">{h.departments}</span></div></div>)}</div>}
              {searched && !resultsLoading && results.length === 0 && query.trim() && <div className="hms-result"><div className="hms-result-icon"><Icon name="search" size={15} /></div><div><strong>No {mode} found for "{query.trim()}"</strong><span>Try a different search term.</span></div></div>}
              </div></div><div className="hms-hero-note"><span className="hms-pulse-line" />Built around your next step</div></section>

              <section className="hms-actions hms-container" id="care-options"><div className="hms-section-kicker"><h2>How can we help today?</h2><p>One clear step at a time.</p></div><div className="hms-action-grid">{actions.map((action) => <button key={action.key} className={"hms-action-card " + action.tone} onClick={() => handleActionCard(action.key)}><span className="hms-action-icon"><Icon name={action.icon} size={18} /></span><span className="hms-action-copy"><strong>{action.title}</strong><small>{action.sub}</small></span><Icon name="arrow" size={17} /></button>)}</div></section>

              <section className="hms-story" id="why-total-care"><div className="hms-container hms-story-grid"><div><div className="hms-eyebrow dark"><span className="hms-dot" />A calmer way through care</div><h2>Care feels better when it feels human.</h2><p>From the first question to the follow-up that matters, Total Care brings your care journey into focus. The important details are easy to find, and the people behind them are never far away.</p><button className="hms-text-link" onClick={() => notify("Our care philosophy is ready for the full story page.")}>See how Total Care works <Icon name="arrow" size={15} /></button></div><div className="hms-care-visual"><div className="hms-visual-back" /><div className="hms-visual-main"><div className="hms-visual-label">Care plan / 01</div><h3>A clear next step</h3><p>Your appointment, care team, and helpful reminders — together.</p><div className="hms-visual-lines"><i /><i /><i /></div></div><div className="hms-visual-bottom"><span>Your care team</span><strong>Always in your corner.</strong></div></div></div></section>

              <section className="hms-services hms-container" id="services"><div className="hms-service-layout"><div><div className="hms-eyebrow dark"><span className="hms-dot" />Here when it matters</div><h2>More ways to care for yourself.</h2><p>Small moments of support can change the shape of a whole health journey.</p></div><div className="hms-service-list">{serviceItems.map((svc) => <div key={svc.key}><article><span>{svc.num}</span><div><h3>{svc.title}</h3><p>{svc.sub}</p><button onClick={() => handleServiceClick(svc.key)}>{svc.btn} <Icon name="arrow" size={13} /></button></div></article>{expandedService === svc.key && <div className="hms-service-doctors">{serviceDoctorsLoading ? <p className="hms-muted">Loading doctors...</p> : serviceDoctors.length === 0 ? <p className="hms-muted">No doctors currently available in this specialty. Add doctors via the Admin dashboard.</p> : serviceDoctors.map((doc) => <div key={doc.id} className="hms-service-doctor-card"><Icon name="stethoscope" size={15} /><div><strong>{doc.name}</strong><span>{doc.department} · {doc.degree} · {doc.yearsOfExperience} yrs</span></div></div>)}</div>}</div>)}</div></div></section>
          </main>

          <footer className="hms-footer" id="footer"><div className="hms-container hms-footer-inner"><a className="hms-brand" href="#top"><span className="hms-brand-mark"><Icon name="plus" size={18} /></span><span>Total <span>Care</span></span></a><small>Patient-first care, connected.</small><div><button onClick={() => notify("Support is ready to connect to the Total Care help desk.")}>Contact support</button><button onClick={() => notify("Privacy information will be provided by the existing product shell.")}>Privacy</button></div></div></footer>
          {feedback && <div className="hms-toast" role="status"><Icon name="heart" size={16} /><span>{feedback}</span><button onClick={() => setFeedback("")}><Icon name="close" size={14} /></button></div>}
          {emergencyOpen && <div className="hms-modal-backdrop" onClick={() => setEmergencyOpen(false)}><div className="hms-modal" role="dialog" aria-modal="true" aria-labelledby="hms-emergency-heading" onClick={(event) => event.stopPropagation()}><div className="hms-modal-top"><span className="hms-modal-icon"><Icon name="life" size={21} /></span><button onClick={() => setEmergencyOpen(false)} aria-label="Close emergency access"><Icon name="close" size={20} /></button></div><h2 id="hms-emergency-heading">You're not alone in an urgent moment.</h2><p>If someone is in immediate danger, call your local emergency number first. For Total Care urgent guidance, choose the option that best fits what you need.</p><div className="hms-emergency-options"><button onClick={() => notify("Emergency calling is ready for your regional connection.")}><Icon name="phone" size={17} /><strong>Call emergency services</strong><span>Use your local emergency number for immediate danger.</span></button><button onClick={() => { setEmergencyOpen(false); loadAllHospitals(); }}><Icon name="stethoscope" size={17} /><strong>Find urgent care</strong><span>Locate a Total Care team near you.</span></button></div></div></div>}
      </div>;
    }

    export default HomePage;