import { cleanStart } from './game/cleanStart';

// Run before any app module reads profile or history storage.
cleanStart();
void import('./appEntry');
