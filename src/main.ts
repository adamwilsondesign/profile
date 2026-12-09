import '@fontsource-variable/inter/opsz.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/paper.css';
import { mountHero } from './sections/hero/hero';
import { mountLogoStrip } from './sections/logo-strip/logo-strip';
import { mountInformation } from './sections/information/information';
import { mountHistory } from './sections/history/history';
import { mountProjects } from './sections/projects/projects';
import { mountCaseStudy } from './sections/case-study/case-study';
import { mountSideQuests } from './sections/side-quests/side-quests';
import { mountBook } from './sections/book/book';
import { mountLeadership } from './sections/leadership/leadership';
import { mountSpeaking } from './sections/speaking/speaking';
import { mountContact } from './sections/contact/contact';
import { mountFooter } from './sections/footer/footer';
import { mountPaper } from './lib/paper';
import { mountNav } from './sections/nav/nav';
import './sections/nav/nav.css';

const app = document.getElementById('app')!;
mountHero(app);
mountLogoStrip(app);
mountInformation(app);
mountHistory(app);
mountProjects(app);
mountSideQuests(app);
mountBook(app);
mountLeadership(app);
mountSpeaking(app);      // 08b placeholder, part of the Leadership anchor (D-041)
mountContact(app);       // 09 provisional contact form (D-041)
mountFooter();           // 10 provisional (after <main>)
mountCaseStudy();
mountNav();            // D-040 user-specified nav bar (after the hero, which it docks against)
mountPaper(app);       // D-039 bleed-through behind the light sections
