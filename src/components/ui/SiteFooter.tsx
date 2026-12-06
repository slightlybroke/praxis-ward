import { store } from '../../game/store';
import { BrandMark, enterHospital, goToLandingSection } from './chrome';

const REPO = 'https://github.com/slightlybroke/praxis-ward';

/** Landing footer: brand + links over the pixel night street, with the
 *  credits line sitting on the road at the very bottom. */
export function SiteFooter() {
  return (
    <footer className="site-footer night">
      <div className="wrap footer-top">
        <div className="footer-brand">
          <span className="footer-lockup">
            <BrandMark size={40} />
            <span className="footer-word">Praxis Ward</span>
          </span>
          <p className="footer-line">
            Confidence begins with <em>practice</em>.
          </p>
          <p className="footer-tag">A safe place to practise care. Listen closely, explore your reasoning, and learn from every conversation.</p>
        </div>

        <nav className="footer-nav" aria-label="Footer">
          <div>
            <p className="kicker">Practise</p>
            <ul>
              <li>
                <button type="button" className="footer-link" onClick={enterHospital}>
                  Enter the hospital
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => store.setScreen('library')}>
                  Case library
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => store.openOsce()}>
                  OSCE exam mode
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => store.setScreen('history')}>
                  Past debriefs
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => goToLandingSection('how')}>
                  How it works
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="kicker">Project</p>
            <ul>
              <li>
                <a className="footer-link" href={REPO} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={enterHospital}>Start practising</button>
              </li>
              <li>
                <a className="footer-link" href="/assets/CREDITS.md" target="_blank" rel="noreferrer">
                  Asset credits
                </a>
              </li>
            </ul>
          </div>
        </nav>
      </div>


      <div className="footer-base">
        <div className="wrap footer-base-inner">
          <p>
            Praxis Ward · A safe place to practise care.
          </p>
          <p className="footer-small">Synthetic cases, for training only. Not clinical advice.</p>
        </div>
      </div>
    </footer>
  );
}
