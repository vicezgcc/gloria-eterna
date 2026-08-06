import { useMemo, useState, type ChangeEvent } from "react";
import { clubs, competitions, countriesByCompetition } from "../data/clubs";
import { formations } from "../data/formations";
import type { Club, CompetitionId, Formation } from "../types";
import { WikiLogo } from "./WikiLogo";

interface SetupWizardProps {
  competition: CompetitionId;
  club: Club;
  formation: Formation;
  onCompetitionChange: (competition: CompetitionId) => void;
  onClubChange: (club: Club) => void;
  onFormationChange: (formation: Formation) => void;
  onStart: () => void;
}

const StoryPanel = () => (
  <aside className="story-panel">
    <div className="app-version" aria-label="Versión 4.10.1">v4.10.1</div>
    <div className="story-number">01</div>
    <div className="story-kicker">TU HISTORIA EMPIEZA AHORA</div>
    <h1 className="story-title">ARMA EL<br />EQUIPO QUE</h1>
    <p className="story-script">vivirá para<br />siempre.</p>
    <p className="story-copy">Dieciséis nombres. Cinco minutos. Tres vidas. Una sola oportunidad de alcanzar la gloria.</p>
    <div className="story-stats">
      <div><strong>16</strong><span>FUTBOLISTAS</span></div>
      <div className="pink"><strong>05:00</strong><span>MINUTOS</span></div>
      <div className="yellow"><strong>3</strong><span>VIDAS</span></div>
    </div>
  </aside>
);

export function SetupWizard({
  competition,
  club,
  formation,
  onCompetitionChange,
  onClubChange,
  onFormationChange,
  onStart,
}: SetupWizardProps) {
  const [step, setStep] = useState(1);
  const countries = countriesByCompetition(competition);
  const [country, setCountry] = useState(countries[0]);
  const [query, setQuery] = useState("");

  const visibleClubs = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("es");
    return clubs.filter((item) => {
      const sameCompetition = item.competitions.includes(competition);
      const sameCountry = country ? item.country === country : true;
      const matchesQuery = !normalized || item.name.toLocaleLowerCase("es").includes(normalized);
      return sameCompetition && sameCountry && matchesQuery;
    });
  }, [competition, country, query]);

  const selectCompetition = (id: CompetitionId) => {
    onCompetitionChange(id);
    const nextCountries = countriesByCompetition(id);
    const nextCountry = nextCountries[0];
    setCountry(nextCountry);
    setQuery("");
    const nextClub = clubs.find((item) => item.competitions.includes(id) && item.country === nextCountry);
    if (nextClub) onClubChange(nextClub);
  };

  return (
    <main className="setup-page">
      <StoryPanel />
      <section className="wizard-card">
        <nav className="wizard-steps">
          {[1, 2, 3].map((item) => (
            <button key={item} className={`${step === item ? "active" : ""} ${step > item ? "complete" : ""}`} onClick={() => item <= step && setStep(item)}>
              <span>{step > item ? "✓" : item}</span>
              {item === 1 ? "COMPETICIÓN" : item === 2 ? "TU CLUB" : "FORMACIÓN"}
            </button>
          ))}
        </nav>

        <div className="wizard-content">
          {step === 1 && (
            <>
              <div className="step-label">PASO 1 DE 3</div>
              <h2>ELIGE TU COMPETICIÓN</h2>
              <p className="step-description">Cada torneo tiene sus propias noches, clubes e identidad.</p>
              <div className="competition-grid">
                {competitions.map((item) => (
                  <button key={item.id} className={`competition-card ${item.color} ${competition === item.id ? "selected" : ""}`} onClick={() => selectCompetition(item.id)}>
                    <span className="selection-dot">{competition === item.id ? "✓" : ""}</span>
                    <WikiLogo title={item.wikiTitle} alt={item.name} className="competition-logo" />
                    <small>{item.eyebrow}</small>
                    <strong>{item.name}</strong>
                    <p>{item.description}</p>
                    <i />
                  </button>
                ))}
              </div>
              <button className="primary-action" onClick={() => setStep(2)}>ELEGIR MI CLUB <span>→</span></button>
            </>
          )}

          {step === 2 && (
            <>
              <div className="step-label">PASO 2 DE 3</div>
              <h2>ELIGE TU IDENTIDAD</h2>
              <p className="step-description">60 clubes por competición, organizados por sus ligas principales.</p>
              <div className="country-tabs">
                {countries.map((item) => (
                  <button key={item} className={country === item ? "active" : ""} onClick={() => setCountry(item)}>{item}</button>
                ))}
              </div>
              <div className="club-search">
                <input value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} placeholder="Buscar club..." />
                <span>{visibleClubs.length} CLUBES</span>
              </div>
              <div className="club-grid">
                {visibleClubs.map((item) => (
                  <button key={item.id} className={`club-card ${club.id === item.id ? "selected" : ""}`} onClick={() => onClubChange(item)}>
                    <WikiLogo title={item.wikiTitle} alt={`Escudo de ${item.name}`} className="club-crest" accent={item.accent} />
                    <strong>{item.name}</strong>
                    <small>{item.country}</small>
                  </button>
                ))}
              </div>
              <div className="wizard-actions">
                <button className="back-action" onClick={() => setStep(1)}>← VOLVER</button>
                <button className="primary-action" onClick={() => setStep(3)}>ELEGIR FORMACIÓN <span>→</span></button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="step-label">PASO 3 DE 3</div>
              <h2>DEFINE EL SISTEMA</h2>
              <p className="step-description">Diez formaciones populares con posiciones exactas.</p>
              <div className="formation-grid">
                {formations.map((item) => (
                  <button key={item.id} className={formation.id === item.id ? "selected" : ""} onClick={() => onFormationChange(item)}>
                    <strong>{item.name}</strong><span>{item.summary}</span>
                  </button>
                ))}
              </div>
              <div className="ready-card">
                <WikiLogo title={club.wikiTitle} alt={`Escudo de ${club.name}`} className="club-crest small" accent={club.accent} />
                <div><small>LISTO PARA EMPEZAR</small><strong>{club.name} · {formation.name}</strong></div>
                <b>05:00</b>
              </div>
              <div className="wizard-actions">
                <button className="back-action" onClick={() => setStep(2)}>← VOLVER</button>
                <button className="primary-action" onClick={onStart}>COMENZAR EL DESAFÍO <span>✦</span></button>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
