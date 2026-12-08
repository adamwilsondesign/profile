import '@fontsource-variable/inter/opsz.css';
import './styles/tokens.css';
import './styles/base.css';
import { mountHero } from './sections/hero/hero';

const app = document.getElementById('app')!;
mountHero(app);
// Development-only run-out so the hero release can be evaluated before the next section exists.
const runout = document.createElement('div'); runout.style.height = '120vh'; runout.setAttribute('aria-hidden', 'true'); app.append(runout);
