/** Interface between the Projects gallery and the case-study modal (D-010). The gallery only emits. */
export type CaseStudyRequest = { id: string; trigger: HTMLElement };
const EVT = 'casestudy:open';
export const openCaseStudy = (id: string, trigger: HTMLElement) => dispatchEvent(new CustomEvent<CaseStudyRequest>(EVT, { detail: { id, trigger } }));
export const onCaseStudyRequest = (fn: (r: CaseStudyRequest) => void) => addEventListener(EVT, e => fn((e as CustomEvent<CaseStudyRequest>).detail));
