import React from 'react';
import './activityGuide.css';

/** Shared, non-navigational map for topics with real interactive content.
 * It explains activity independence; it never creates new steps or changes tool state. */
export function ActivityGuide({activities,stage='explore',subject}){
 if(!activities?.length)return null;
 const multiple=activities.length>1;
 return <aside className="ag-map" aria-label="Map of activities on this page">
  <div className="ag-map-heading">
   <span className="aa-label">ACTIVITY OVERVIEW</span>
   <h3>{multiple?activities.length+' activities to explore':'What you can explore here'}</h3>
   <p>{multiple?'Everything is already on this page. Scroll naturally and use the activities in any order.':'You can experiment freely. Changing a control updates only this explorer.'}</p>
  </div>
  {!multiple&&<div className="ag-map-single"><strong>{activities[0].title}</strong><p>{activities[0].description}</p></div>}
  {multiple&&<div className="ag-map-items">
   {activities.map((item,i)=><div key={item.id} className="ag-map-item">
     <b aria-hidden="true">{String(i+1).padStart(2,'0')}</b>
     <span><strong>{item.title}</strong><small>{item.description}</small></span>
   </div>)}
  </div>}
  {multiple&&<p className="ag-map-notice"><strong>How these relate:</strong> Each numbered activity keeps its own settings and results. Controls within the same activity may work together; changing one numbered activity does not transfer values to another.</p>}
  {stage==='learn'&&<p className="ag-map-foot">These interactive examples help explain {subject||'the topic'}. You can revisit them in Explore without extra navigation.</p>}
 </aside>;
}

/** Frame adds a purpose/relationship explanation without altering the underlying lab. */
export function ActivityFrame({index,total,title,description,children}){
 return <section className="ag-activity" aria-label={'Activity '+index+': '+title}>
  <header className="ag-activity-heading">
   <span className="ag-activity-number">{String(index).padStart(2,'0')} <small>/ {String(total).padStart(2,'0')}</small></span>
   <div><h3>{title}</h3><p>{description}</p>
    {total>1&&<span className="ag-local-note">Independent of other numbered activities · Controls inside this activity work together</span>}
   </div>
  </header>
  <div className="ag-activity-content">{children}</div>
 </section>;
}
