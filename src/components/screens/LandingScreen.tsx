import { useMemo } from 'react';
import { store } from '../../game/store';
import { CASES, getPatientCase } from '../../data/cases';
import { TESTS } from '../../data/tests';
import { MEDICATIONS } from '../../data/medications';
import { CLINIC_IDS, CLINIC_LABELS, type ClinicId } from '../../game/clinic';
import { AppHeader, enterHospital, goToLandingSection } from '../ui/chrome';
import { Pipeline } from '../ui/Pipeline';
import ConsultationFigure from '../ui/ConsultationFigure';
import { HeroPreview } from '../ui/HeroPreview';
import { SiteFooter } from '../ui/SiteFooter';
import { AttendingPortrait, CLINIC_GLYPH, PixelGlyph } from '../ui/pixel/PixelIcon';
import { ArrowIcon, CountUp, Dither, OrnamentRule } from '../ui/pixel/Bits';

const SPECIALTIES = CLINIC_IDS.filter((id) => id !== 'all-specialties' && CASES.some((c) => c.clinic === id));

interface SpecialtyStat {
  id: ClinicId;
  count: number;
  minAge: number;
  maxAge: number;
  flagged: number;
}

function specialtyStats(): SpecialtyStat[] {
  return SPECIALTIES.map((id) => {
    const list = CASES.filter((c) => c.clinic === id);
    const ages = list.map((c) => c.age);
    const flagged = list.filter((c) => {
      const s = getPatientCase(c.id)?.severity;
      return s === 'urgent' || s === 'critical';
    }).length;
    return { id, count: list.length, minAge: Math.min(...ages), maxAge: Math.max(...ages), flagged };
  });
}

const NURSE_TOOLS = [
  { name: 'order_test', what: 'Orders labs, imaging and bedside tests; the result lands in the chart.' },
  { name: 'check_allergies', what: 'Checks the allergy record plus NIH RxClass and the openFDA label, and cites them.' },
  { name: 'prescribe', what: 'Writes the prescription against the formulary; holds anything unsafe.' },
  { name: 'schedule_follow_up', what: 'Records a follow-up plan on the local chart.' },
];

/** The three agents in the consultation room. */
const AGENTS = [
  'Patient (EN / HI / KN)',
  'Nurse Ruby (orders & drug safety)',
  'Attending / OSCE Examiner',
];

export function LandingScreen() {
  const stats = useMemo(specialtyStats, []);

  return (
    <div className="page landing">
      <AppHeader overlay />
      <main>
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="hero" aria-labelledby="hero-title">

          <div className="hero-inner">
            <div className="hero-copy">
              <p className="kicker enter" style={{ ['--enter-delay' as string]: '0.1s' }}>
                Voice-led clinical practice
              </p>
              <h1 id="hero-title" className="wordmark enter" style={{ ['--enter-delay' as string]: '0.2s' }}>
                <span className="wordmark-text" data-text="Praxis Ward">Praxis Ward</span>
              </h1>
              <p className="hero-tag enter" style={{ ['--enter-delay' as string]: '0.32s' }}>
                A safe place to practise care.
              </p>
              <div className="enter" style={{ ['--enter-delay' as string]: '0.4s' }}>
                <OrnamentRule />
              </div>
              <p className="hero-sub enter" style={{ ['--enter-delay' as string]: '0.48s' }}>
                {CASES.length} patients · {SPECIALTIES.length} specialties · 3 languages · {AGENTS.length} AI agents
              </p>
              <p className="praxis-intro">
                Talk to your patient in English, Hindi, or Kannada, command Nurse Ruby for labs and safety-checked
                prescriptions, and get graded by an Attending or OSCE Examiner against real clinical guidelines.
              </p>
              <div className="hero-actions enter" style={{ ['--enter-delay' as string]: '0.56s' }}>
                <button type="button" className="btn btn-primary btn-lg" onClick={enterHospital}>
                  Enter the hospital
                </button>
                <button type="button" className="btn btn-secondary btn-lg" onClick={() => store.setScreen('library')}>
                  Case library <ArrowIcon />
                </button>
              </div>
              <button
                type="button"
                className="text-link enter"
                style={{ ['--enter-delay' as string]: '0.64s' }}
                onClick={() => goToLandingSection('how')}
              >
                How it works <ArrowIcon size={12} />
              </button>
            </div>
            <div className="praxis-emblem" aria-hidden="true">
              <span className="praxis-emblem-label">THE PRACTICE OF CARE</span>
              <img src="/brand/praxis-ward-icon.png" alt="" width="420" height="420" />
              <span className="praxis-emblem-note">Listen. Reason. Reflect.</span>
            </div>
          </div>
        </section>

        {/* ── About / how it works ─────────────────────────────── */}
        <section id="how" className="band paper dots" aria-labelledby="how-title">
          <div className="wrap">
            <h2 id="how-title" className="h2">
              Praxis Ward is a hospital that <span className="accent">talks back.</span>
            </h2>

            <div className="about-grid">
              <div className="dialog">
                <div className="dialog-head">
                  <AttendingPortrait size={64} />
                  <div>
                    <p className="kicker">Attending</p>
                    <p className="dialog-sub">Your first ward round starts here.</p>
                  </div>
                </div>
                <p className="dialog-body">
                  Sit down, the patient's already talking. Take the history out loud, tell the charge
                  nurse what you want and she'll run it, then commit to a diagnosis. When you end the
                  consultation I'll mark it against the rubric and show you the guideline behind
                  every point.
                </p>
              </div>
              <figure className="night" style={{ margin: 0 }}>
                <ConsultationFigure className="consultation-figure" />
              </figure>
            </div>

            <Pipeline />

            <dl className="stats">
              <div className="stat">
                <dt>Specialties</dt>
                <dd><CountUp value={SPECIALTIES.length} /></dd>
              </div>
              <div className="stat">
                <dt>Patients</dt>
                <dd><CountUp value={CASES.length} /></dd>
              </div>
              <div className="stat">
                <dt>Orderable tests</dt>
                <dd><CountUp value={TESTS.length} /></dd>
              </div>
              <div className="stat">
                <dt>Medicines</dt>
                <dd><CountUp value={MEDICATIONS.length} /></dd>
              </div>
              <div className="stat">
                <dt>AI agents</dt>
                <dd><CountUp value={AGENTS.length} /></dd>
              </div>
            </dl>
          </div>
        </section>

        <Dither from="paper" to="night" />

        {/* ── The nurse agent ──────────────────────────────────── */}
        <section id="nurse" className="band night sky" aria-labelledby="nurse-title">
          <div className="wrap nurse-grid">
            <div>
              <h2 id="nurse-title" className="h2">
                A nurse that <span className="accent">gets things done.</span>
              </h2>
              <p className="lede">
                Say the order the way you would on a ward. The charge-nurse agent hears it in the
                transcript, plans it, calls her tools one by one, and tells you out loud when it's
                done. Her tools update the chart and check public drug safety databases. If a tool refuses, you see why.
              </p>
              <ul className="tool-list">
                {NURSE_TOOLS.map((t) => (
                  <li key={t.name}>
                    <code className="tool-chip">{t.name}</code>
                    <span>{t.what}</span>
                  </li>
                ))}
              </ul>
            </div>
            <HeroPreview />
          </div>
        </section>

        <Dither from="night" to="paper" />

        {/* ── Specialties rail ─────────────────────────────────── */}
        <section id="specialties" className="band paper dots" aria-labelledby="spec-title">
          <div className="wrap">
            <div className="band-head">
              <h2 id="spec-title" className="h2">
                Pick a <span className="accent">specialty.</span>
              </h2>
              <button type="button" className="text-link" onClick={() => store.setScreen('library')}>
                All patients <ArrowIcon size={12} />
              </button>
            </div>
          </div>
          <ul className="rail" aria-label="Specialties">
            {stats.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className="spec-card"
                  onClick={() => {
                    store.setPolyclinicClinic(s.id);
                    store.setScreen('library');
                  }}
                >
                  <span className="spec-vignette" aria-hidden="true">
                    <PixelGlyph name={CLINIC_GLYPH[s.id]} size={70} main="var(--primary)" hi="#faf7ef" />
                  </span>
                  <span className="spec-body">
                    <span className="kicker">{s.count} patients</span>
                    <span className="spec-name">{CLINIC_LABELS[s.id]}</span>
                    <span className="chips">
                      <span className="chip">Ages {s.minAge}–{s.maxAge}</span>
                      {s.flagged > 0 && <span className="chip chip--warn">{s.flagged} urgent</span>}
                    </span>
                    <span className="spec-go" aria-hidden="true">
                      <ArrowIcon />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Practice vs. Exam day ───────────────────────────── */}
        <section id="osce" className="band paper" aria-labelledby="osce-title">
          <div className="wrap landing-osce">
            <div>
              <h2 id="osce-title" className="h2">
                Practice openly, or <span className="accent">rehearse exam day.</span>
              </h2>
              <p className="lede">
                Practise outpatient consultations at your own pace with Nurse Ruby's live safety alerts, or switch to
                OSCE mode: a candidate brief, eight minutes on the clock, no hints, and an examiner checklist with
                quotes from what you actually said.
              </p>
            </div>
            <div className="landing-osce-side">
              <ul className="osce-rules">
                <li>Stations drawn at random from one specialty or mixed across all 81 cases.</li>
                <li>Met, partly met, or not met for every item, plus a global rating.</li>
                <li>Missed safety errors revealed at the bell. Print the report as a PDF.</li>
              </ul>
              <div className="row-actions">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => store.openOsce()}>
                  Start an OSCE station
                </button>
                <button type="button" className="btn btn-secondary btn-lg" onClick={() => store.setScreen('history')}>
                  Past debriefs <ArrowIcon />
                </button>
              </div>
            </div>
          </div>
        </section>

        <Dither from="paper" to="night" />
      </main>

      <SiteFooter />
    </div>
  );
}
