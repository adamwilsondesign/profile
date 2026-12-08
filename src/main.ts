import '@fontsource-variable/inter/opsz.css';
import './styles/tokens.css';
import './styles/base.css';
import { mountHero } from './sections/hero/hero';
import { mountLogoStrip } from './sections/logo-strip/logo-strip';
import { mountInformation } from './sections/information/information';
import { mountHistory } from './sections/history/history';
import { mountProjects } from './sections/projects/projects';
import { mountCaseStudy } from './sections/case-study/case-study';
import { mountSideQuests } from './sections/side-quests/side-quests';
import { mountBook } from './sections/book/book';
import { mountLeadership } from './sections/leadership/leadership';

const app = document.getElementById('app')!;
mountHero(app);
mountLogoStrip(app);
mountInformation(app);
mountHistory(app);
mountProjects(app);
mountSideQuests(app);
mountBook(app);
mountLeadership(app);
mountCaseStudy();
// Development-only run-out until the following sections exist.
const runout = document.createElement('div'); runout.style.height = '120vh'; runout.setAttribute('aria-hidden', 'true'); app.append(runout);
