import { writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { event, themes, topicKeywords, organizers, schedule, workshop, invitedSpeakers } from './content.mjs';
import { renderHome } from './home.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const arrow = '<span aria-hidden="true">↗</span>';
const renderTopic = topic => topicKeywords.reduce((html, keyword) => html.replace(esc(keyword), `<strong>${esc(keyword)}</strong>`), esc(topic));
const links = [['index.html','Home'],['cfp.html','Call for Papers'],['schedule.html','Program'],['speakers.html','Speakers'],['organizers.html','Organizers']];
const pending = event.status !== 'confirmed';
const badge = pending ? 'Proposed workshop' : 'WSDM 2027 workshop';
const pill = '<span class="status-pill"><span></span>Tentative</span>';

function header(page) {
  return `<a class="skip-link" href="#main-content">Skip to content</a>
  <div class="announcement"><div class="container"><span class="announcement-right">Web & data mining meets mobility</span></div></div>
  <header class="site-header"><div class="container nav-inner">
    <div class="brand-group"><a class="wordmark" href="index.html" aria-label="AMI’27 home"><img src="assets/img/ami27-logo-transparent.png" width="2172" height="724" alt="AMI’27 — Agentic Mobility Intelligence"></a><a class="conference-brand" href="https://www.wsdm-conference.org/2027/" target="_blank" rel="noopener noreferrer" aria-label="Visit the WSDM 2027 conference website (opens in a new tab)"><img src="assets/img/wsdm-2027-logo-transparent.png" width="2152" height="731" alt="WSDM 2027"></a></div>
    <button class="menu-toggle" type="button" aria-controls="primary-navigation" aria-expanded="false"><span class="menu-lines" aria-hidden="true"></span><span class="sr-only">Open navigation</span></button>
    <nav class="site-nav" id="primary-navigation" aria-label="Main navigation">${links.map(([href,label])=>`<a href="${href}"${page===href?' class="active" aria-current="page"':''}>${label}</a>`).join('')}<a class="nav-contact" href="mailto:${esc(event.contact.email)}">Get in touch ${arrow}</a></nav>
  </div></header>`;
}
function footer() {
  return `<footer class="site-footer"><div class="container"><div class="footer-top"><div><a class="footer-brand" href="index.html">AMI’27<span class="footer-dot">.</span></a><p>Learning from the movement we influence.</p></div><div class="footer-contact"><span class="eyebrow">Primary contact</span><a href="mailto:${esc(event.contact.email)}">${esc(event.contact.name)} ${arrow}</a><span>${esc(event.contact.email)}</span></div></div><div class="footer-bottom"><span>© 2027 AMI’27 Organizing Team</span><span>${pending?'Proposed for WSDM 2027 · Program subject to confirmation':'WSDM 2027 · Agentic Mobility Intelligence'}</span></div></div></footer>`;
}
function dates(compact=false) {
  return `<div class="dates-list${compact?' dates-compact':''}"><div><span class="date-label">Paper submission</span><strong>${esc(event.submissionDate)}</strong></div><div><span class="date-label">Author notification</span><strong>${esc(event.notificationDate)}</strong></div><div><span class="date-label">Workshop</span><strong>${esc(event.date)}</strong></div></div><p class="fine-print">Submission and notification deadlines: 23:59 Anywhere on Earth (AoE, UTC−12), following the <a href="${esc(event.deadlinesSourceUrl)}">WSDM 2027 workshop timeline</a>.</p>`;
}
function pageHero(kicker,title,description,extra='') {
  return `<section class="page-hero"><div class="container"><div class="eyebrow">${kicker}</div><h1>${title}</h1><p class="page-lead">${description}</p>${extra}</div></section>`;
}
function contactBand(title='Let’s connect data, decisions and people.',text='Bring your research, experience and open questions to the conversation.') {
  return `<section class="contact-band"><div class="container contact-band-inner"><div><h2>${title}</h2><p>${text}</p></div><a class="button button-light" href="mailto:${esc(event.contact.email)}">Contact the organizers ${arrow}</a></div></section>`;
}
function home() {
  return renderHome({ event, themes, workshop, pending, esc, renderTopic, arrow, dates, contactBand });
}
function cfp() {
  return `${pageHero('Contribute to AMI’27','Call for Papers','Research topics, submission requirements, and review arrangements for AMI’27.',pending?'<div class="hero-status">'+pill+'<span>Submission details are subject to confirmation.</span></div>':'')}
  <section class="section"><div class="container"><div class="content-sidebar-grid"><div class="main-prose"><h2>Scope & Contributions</h2><p>We welcome methodological, empirical, systems, dataset and position contributions that connect mobility data mining, recommendation, participant interaction and closed-loop learning.</p><p>A contribution does not need to implement an entire closed loop. Component-level work is welcome when it explains its implications for downstream decisions or interaction. Well-supported negative results and early-stage contributions are also encouraged.</p><section class="topic-block" id="topics"><h3 class="topic-section-title">Topics of interest</h3>${themes.map(t=>`<article class="topic-group" id="theme-${t.number}"><span class="topic-index">${t.number}</span><div><h3>${t.title}</h3><ul class="clean-list">${t.topics.map(topic=>`<li>${renderTopic(topic)}</li>`).join('')}</ul></div></article>`).join('')}<p class="scope-note">Across these themes, we encourage attention to location privacy, equitable service access, robustness, user agency and responsible experimentation. Low-level vehicle control, autonomous-driving perception and infrastructure engineering are in scope only when clearly connected to platform-level mining, recommendation or interaction.</p></section>
  <section class="article-section" id="submission-guidelines"><h2>Paper Format</h2><p><strong>All workshop papers must not exceed 5 pages, including references.</strong></p><p>Papers must be written in English and formatted using the ACM <code>sigconf</code> template. We use <strong class="review-policy">single-blind peer review</strong>: reviewers can see author identities, while reviewer identities are not disclosed to authors. Please include author names and affiliations; anonymization is not required.</p><p>Position papers should present a substantive research question and a defensible argument. Systems and dataset papers should explain their scientific value, intended use and evaluation limitations.</p><h3 id="cmt-acknowledgement">Microsoft CMT acknowledgement</h3><p>The Microsoft CMT service was used for managing the peer-reviewing process for this conference. This service was provided for free by Microsoft and they bore all expenses, including costs for Azure cloud services as well as for software development and support.</p></section>
  <section class="article-section"><h2>Review & Presentation</h2><div class="guideline-row"><div><h3>Review criteria</h3><p>We plan to obtain at least three reviews for each submission. Criteria include relevance, originality, technical or conceptual soundness, clarity, reproducibility where applicable, and potential to stimulate discussion.</p></div></div><div class="guideline-row"><div><h3>In-person participation</h3><p>At least one author of each accepted paper must register and present in person. Remote presentations are not available. Any accepted paper that cannot be presented in person will be excluded from the Companion Proceedings. We plan to offer poster presentation opportunities to all accepted contributions, with selected papers also giving talks.</p></div></div><div class="guideline-row"><div><h3>Publication</h3><p>By default, all accepted workshop papers will be included in the WSDM Companion Proceedings, subject to the in-person presentation requirement.</p><p>Authors who prefer not to have their accepted paper included in the Companion Proceedings should contact the workshop organizers, who will notify the Proceedings Chair of the opt-out request.</p></div></div><div class="guideline-row"><div><h3>Responsible research</h3><p>Discuss relevant data-use constraints and potential privacy, safety or distributional impacts. Make assumptions about feedback and participant behavior explicit.</p></div></div></section></div>
  <aside class="cfp-sidebar" aria-label="Submission dates and contact"><div class="dates-box"><div class="dates-heading"><h3>Important dates</h3></div>${dates(true)}${event.submissionUrl?`<a class="button button-navy button-full" href="${esc(event.submissionUrl)}">Submit your paper ${arrow}</a>`:'<div class="submission-pending"><span class="small-dot"></span>Submission link coming soon</div><p class="fine-print">The submission portal has not been announced.</p>'}</div><div class="sidebar-contact"><span class="eyebrow">Questions about your submission?</span><p>Contact ${event.contact.name}</p><a href="mailto:${esc(event.contact.email)}">${esc(event.contact.email)} ${arrow}</a></div><a class="sidebar-link" href="schedule.html">Explore the proposed program ${arrow}</a></aside></div></div></section>${contactBand('Submission Enquiries','Contact the organizing team with questions about scope, submissions, or participation.')}`;
}
function program() {
  const unscheduledTalks = invitedSpeakers.filter(s => !s.timing);
  const unscheduledSection = unscheduledTalks.length ? `<section class="section"><div class="container"><h2>Invited talks · Time to be announced</h2>${unscheduledTalks.map(s => `<article class="article-section"><span class="eyebrow">${esc(s.honorific)} ${esc(s.name)} · ${esc(s.shortInstitution)}</span><h3>${esc(s.talkTitle)}</h3><p>The presentation time will be announced in the updated program.</p><a class="text-link" href="speakers.html#speaker-${esc(s.slug)}">Read the abstract ${arrow}</a></article>`).join('')}</div></section>` : '';
  return `${pageHero('AMI’27 · Agentic Mobility Intelligence','Workshop Program','Tentative schedule for invited talks, contributed presentations, posters, and the panel.',`<div class="hero-status">${pill}<span>${event.date} · ${event.time} HKT</span></div>`)}
  <section class="section program-section"><div class="container"><div class="program-intro"><div><h2>Schedule</h2></div><div class="program-note"><strong>All times are Hong Kong time (UTC+8).</strong><p>This schedule is tentative. Talk titles, the venue, and further program details will be announced as confirmed.</p><a class="text-link" href="assets/ami27-tentative.ics" download>Add tentative event to calendar ${arrow}</a></div></div><div class="schedule-table"><div class="schedule-table-head"><span>Time · HKT</span><span>Session</span><span>Format</span></div>${schedule.map(s=>`<article class="schedule-row${s.break?' schedule-break':''}"><div class="session-time"><time>${s.start}</time><span>— ${s.end}</span></div><div class="session-description"><h3>${s.title}</h3><p>${s.detail}</p></div><div class="session-type">${s.type}</div></article>`).join('')}</div><p class="fine-print program-footnote">We plan to schedule nine contributed talks, with additional accepted contributions presented as posters. Final presentation slots will depend on accepted submissions.</p></div></section>
  ${unscheduledSection}<section class="section panel-section"><div class="container"><div class="row"><div class="col-md-4"><span class="eyebrow">The panel · 16:20–16:50</span><h2>From prediction<br>to intervention.</h2></div><div class="col-md-7 col-md-offset-1"><p class="large-copy">What changes when mobility systems become agentic?</p><p>We plan to bring together perspectives from data mining, recommendation, agents and mobility deployment. Brief opening positions will lead into moderated debate and audience questions.</p><ul class="panel-questions"><li>When do agentic capabilities improve decisions?</li><li>Which assumptions break when people respond?</li><li>How should we evaluate system-wide consequences?</li></ul><p class="fine-print">Panelists will be announced.</p></div></div></div></section>${contactBand('Presentation and Participation','We plan to offer poster presentation opportunities to all accepted contributions.')}`;
}
function speakerPortrait(s) {
  const file = s.image ? path.join(root, 'assets/img', s.image) : null;
  if (file && existsSync(file)) return `<img class="speaker-portrait" src="assets/img/${esc(s.image)}" width="400" height="400" alt="${esc(s.honorific)} ${esc(s.name)}" decoding="async">`;
  return `<div class="speaker-portrait speaker-portrait-placeholder" role="img" aria-label="Portrait of ${esc(s.name)} to be added"><span aria-hidden="true">${esc(s.initials || '')}</span><small>Portrait forthcoming</small></div>`;
}
function speakerCard(s, index) {
  const numeral = ['I', 'II', 'III', 'IV'][index] || String(index + 1);
  const talkCopy = s.abstract
    ? `<p class="speaker-focus"><strong>Abstract.</strong> ${esc(s.abstract)}</p>`
    : `<p class="speaker-focus"><strong>Planned focus.</strong> ${esc(s.focus)}</p><p class="fine-print">The final title and abstract will be announced.</p>`;
  const talkSlot = s.timing
    ? `<aside class="speaker-slot" aria-label="Tentative talk schedule"><span class="status-pill"><span></span>Tentative</span><p class="speaker-slot-date">${esc(event.date)}</p><p class="speaker-slot-time">${esc(s.timing.start)}–${esc(s.timing.end)} HKT</p><p>${esc(s.timing.duration)}</p><p class="speaker-placement">${esc(s.timing.placement)}</p><a class="text-link" href="schedule.html">View the program ${arrow}</a></aside>`
    : `<aside class="speaker-slot" aria-label="Talk schedule to be announced"><span class="eyebrow">Talk schedule</span><p class="speaker-slot-time">Time to be announced</p><p>The presentation time will be announced in the updated program.</p><a class="text-link" href="schedule.html">View the program ${arrow}</a></aside>`;
  return `<article class="invited-speaker" id="speaker-${esc(s.slug)}" aria-labelledby="${esc(s.slug)}-name">
      <div class="speaker-profile">
        ${speakerPortrait(s)}
        <div class="speaker-profile-copy"><span class="eyebrow">Invited speaker</span><h2 id="${esc(s.slug)}-name">${esc(s.honorific)} ${esc(s.name)}</h2><p class="speaker-role">${esc(s.role)}</p><p class="speaker-affiliation">${s.division ? `${esc(s.division)}<br>` : ''}${s.department ? `${esc(s.department)}<br>` : ''}${esc(s.institution)}</p>${s.biography ? `<p class="speaker-biography">${esc(s.biography)}</p>` : ''}${s.homepage ? `<a class="text-link" href="${esc(s.homepage)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.name)}’s homepage (opens in a new tab)">Personal homepage ${arrow}</a>` : ''}</div>
      </div>
      <div class="speaker-talk">
        <div class="speaker-talk-copy"><span class="eyebrow">Invited talk${s.timing ? ` ${numeral}` : ''}</span><h3>${esc(s.talkTitle)}</h3>${talkCopy}</div>
        ${talkSlot}
      </div>
    </article>`;
}
function speakers() {
  return `${pageHero('AMI’27 · Agentic Mobility Intelligence','Speakers & Panelists','Information about the invited talks and panel at AMI’27.')}
  <section class="section speakers-section"><div class="container">
    ${invitedSpeakers.map(speakerCard).join('\n    ')}
    <p class="speaker-updates">Additional panelists will be announced.</p>
  </div></section>${contactBand('Contact the organizing team','For enquiries about the workshop and its program, please get in touch.')}`;
}
function committee() {
  return `${pageHero('AMI’27 · Agentic Mobility Intelligence','Organizing Committee','The organizing team brings together expertise in mobility data mining, recommendation, intelligent agents, and transportation systems.')}
  <section class="section organizers-section" aria-label="Workshop organizers"><div class="container"><div class="organizer-grid">${organizers.map((o,i)=>`<article class="organizer-card"><div class="organizer-photo">${o.image?`<img src="assets/img/${o.image}" alt="${o.name}" width="600" height="600" loading="lazy" decoding="async">`:`<div class="portrait-placeholder" role="img" aria-label="Portrait of ${o.name} to be added"><span>${o.initials}</span><small>Portrait forthcoming</small></div>`}${o.contact?'<span class="contact-badge">Primary contact</span>':''}</div><div class="organizer-info"><h2>${esc(o.honorific)} ${esc(o.name)}</h2><p class="organizer-institution">${o.institution}</p><p class="organizer-department">${o.department}</p><div class="organizer-links">${o.homepage?`<a class="organizer-email organizer-homepage" href="${esc(o.homepage)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(o.homepageLabel)} for ${esc(o.name)} (opens in a new tab)">${esc(o.homepageLabel)} ${arrow}</a>`:''}<a class="organizer-email" href="mailto:${esc(o.email)}">Email ${arrow}<span class="sr-only"> ${o.name}</span></a></div><details class="bio-details"><summary>Read biography <span aria-hidden="true">+</span></summary><p>${o.bio}</p></details></div></article>`).join('')}</div><p class="fine-print committee-note">We will add further committee information as it is confirmed.</p></div></section>${contactBand('Join the AMI Community','Get in touch about the workshop, contributions or participation.')}`;
}
function shell(filename,title,description,content) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#122e40"><title>${esc(title)} | AMI’27</title><meta name="description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)} | AMI’27"><meta property="og:description" content="${esc(description)}"><meta property="og:site_name" content="AMI’27 — Agentic Mobility Intelligence"><link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/css/bootstrap.min.css"><link rel="stylesheet" href="assets/css/site.css"><link rel="stylesheet" href="assets/css/proposal.css"><link rel="stylesheet" href="assets/css/refinements.css"><link rel="stylesheet" href="assets/css/images.css"><script src="assets/js/site.js" defer></script></head><body class="page-${filename.split('.')[0]}">${header(filename)}<main id="main-content">${content}</main>${footer()}<dialog class="image-dialog" aria-labelledby="image-dialog-title"><div class="image-dialog-toolbar"><h2 id="image-dialog-title">Diagram</h2><div class="dialog-actions"><button type="button" class="dialog-zoom" aria-pressed="false">Actual size</button><button type="button" class="dialog-close" aria-label="Close full-size diagram">Close <span aria-hidden="true">×</span></button></div></div><div class="dialog-image-scroll"><img alt="" class="dialog-image"></div><p>Choose Actual size to inspect details. Press Escape to close.</p></dialog></body></html>\n`;
}
const pages = [
  ['index.html','Agentic Mobility Intelligence','AMI’27 is a WSDM 2027 workshop connecting mobility data mining, recommendation, participant interaction and closed-loop agentic systems.',home()],
  ['cfp.html','Call for Papers','Explore the AMI’27 research topics, submission guidelines, review process and important dates.',cfp()],
  ['schedule.html','Program','The proposed AMI’27 half-day program: invited talks, research presentations, posters and a panel.',program()],
  ['speakers.html','Speakers','Meet the AMI’27 invited speakers: Lei Chen, Yu Zheng, and Zhenliang Ma. Read Zhenliang Ma’s talk abstract on behaviourally grounded mobility agents.',speakers()],
  ['organizers.html','Organizers','Meet the six organizers connecting data mining, intelligent agents and transportation research at AMI’27.',committee()],
];
for (const [filename,title,description,content] of pages) await writeFile(path.join(root,filename),shell(filename,title,description,content),'utf8');
await mkdir(path.join(root,'assets'),{recursive:true});
const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//AMI27//Workshop Preview//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','BEGIN:VEVENT','UID:ami27-tentative-20270219@ami27.local','DTSTAMP:20261029T000000Z','DTSTART:20270219T053000Z','DTEND:20270219T090000Z','SUMMARY:AMI27 - Agentic Mobility Intelligence (Tentative)','DESCRIPTION:Half-day workshop at WSDM 2027. Dates and venue are subject to confirmation. 13:30-17:00 Hong Kong time (UTC+8).','LOCATION:Venue to be announced','STATUS:TENTATIVE','TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR'].join('\r\n')+'\r\n';
// RFC 5545 content lines must be folded at 75 octets. These calendar fields are ASCII.
const foldedIcs = ics.split('\r\n').map(line => {
  let folded = line.slice(0,75);
  for (let offset=75; offset<line.length; offset+=74) folded += '\r\n '+line.slice(offset,offset+74);
  return folded;
}).join('\r\n');
await writeFile(path.join(root,'assets/ami27-tentative.ics'),foldedIcs,'utf8');
console.log(`Built ${pages.length} static pages and the tentative calendar event.`);
