import React from 'react';
import './topic22.css';

/** Topic 2.2 layout-only trial. Scientific inputs and models live in their
 * existing independent tools; this component never shares their state. */
export const TOPIC22_ACTIVITIES=[
 {id:'protonation',number:'01',title:'See how pH changes protonation',
  description:'Choose an acid/base pair, change pH, and see the protonated and deprotonated fractions.',
  action:'Try: Move pH above and below the selected pKa.'},
 {id:'calculator',number:'02',title:'Calculate pH from concentration',
  description:'Choose strong or weak acid/base, enter a concentration, and inspect the calculated pH.',
  action:'Try: Compare a strong acid and a weak acid at the same concentration.'},
 {id:'polyprotic',number:'03',title:'Explore phosphate and citrate species',
  description:'Choose a triprotic acid and see how its four protonation states change with pH.',
  action:'Try: Move pH across the three pKa values.'}
];

export function Topic22Overview(){
 return <section className="wa22-overview" aria-labelledby="wa22-overview-heading">
  <div className="wa22-overview-intro">
   <span className="aa-label">YOUR ACTIVITY MAP</span>
   <h3 id="wa22-overview-heading">Three experiments, one scrollable page</h3>
   <p>Start anywhere and scroll to the next activity when you're ready. Nothing needs to be submitted, and changing values is safe.</p>
  </div>
  <div className="wa22-overview-items" aria-label="Three independent experiments on this page">
   {TOPIC22_ACTIVITIES.map(item=><div key={item.id} className="wa22-overview-item">
    <span className="wa22-number" aria-hidden="true">{item.number}</span>
    <div><strong>{item.title}</strong><p>{item.description}</p></div>
   </div>)}
  </div>
  <p className="wa22-relationship"><strong>How the activities relate:</strong> They explore related acid–base chemistry but run independently. A value changed in one activity <strong>does not</strong> change either of the others. All results stay within their own activity.</p>
 </section>;
}

export function Topic22Activity({itemId,children}){
 const item=TOPIC22_ACTIVITIES.find(x=>x.id===itemId);
 if(!item)return null;
 const headingId='wa22-'+item.id+'-heading';
 return <section className="bm-lab wa-lab wa22-activity" id={'wa22-'+item.id} aria-labelledby={headingId}>
  <header className="wa22-activity-head">
   <span className="wa22-number" aria-hidden="true">{item.number}</span>
   <div className="wa22-activity-heading">
    <h3 id={headingId}>{item.title}</h3>
    <p>{item.description}</p>
    <p className="wa22-try"><strong>{item.action.split(':')[0]}:</strong>{item.action.slice(item.action.indexOf(':')+1)}</p>
   </div>
  </header>
  <p className="wa22-independent"><span aria-hidden="true">○</span> Independent activity · Changes here affect only this activity, not the next one.</p>
  <div className="wa22-activity-body">{children}</div>
 </section>;
}
