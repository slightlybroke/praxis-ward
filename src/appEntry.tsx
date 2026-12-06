import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/app.css';
import './styles/indic.css';
import './styles/praxis.css';
import { clearAllConversationStorage } from './voice/conversationStore';

// Each browser load is a fresh encounter. Keep profile and debrief history after
// the first clean start, but clear old patient conversation transcripts.
clearAllConversationStorage();

const rootEl = document.getElementById('root');
if (!rootEl) throw new Error('#root not found');

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
