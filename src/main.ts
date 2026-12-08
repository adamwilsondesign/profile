import '@fontsource-variable/inter/opsz.css';
import './styles/tokens.css';
import './styles/base.css';
import { mountHero } from './sections/hero/hero';
import { mountLogoStrip } from './sections/logo-strip/logo-strip';
import { mountInformation } from './sections/information/information';
// STAGE09 import { mountHistory } from './sections/history/history';

const app = document.getElementById('app')!;
mountHero(app);
mountLogoStrip(app);
mountInformation(app);
// STAGE09 mountHistory(app);
// Development-only run-out until the following sections exist.
const runout = document.createElement('div'); runout.style.height = '120vh'; runout.setAttribute('aria-hidden', 'true'); app.append(runout);
