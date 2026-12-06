import React,{useRef,useState} from 'react';
import './plotExport.css';

const SVG_NS='http://www.w3.org/2000/svg';
const createSvgNode=(tag,attributes={},text='')=>{
 const node=document.createElementNS(SVG_NS,tag);
 Object.entries(attributes).forEach(([key,value])=>node.setAttribute(key,String(value)));
 if(text)node.textContent=text;
 return node;
};

function exportableSvg(plot,title){
 if(!plot)throw new Error('The plot could not be found.');
 const bounds=plot.viewBox.baseVal;
 if(!bounds||!(bounds.width>0)||!(bounds.height>0))throw new Error('The plot has no exportable viewBox.');
 const width=bounds.width,height=bounds.height,header=42;
 const parent=plot.parentElement;
 const rows=[...(parent?.querySelectorAll('.wa-dilution-legend span,.wa-p2-legend span,.map-legend span')||[])];
 const legend=rows.map(row=>{
  const swatch=row.querySelector('i');
  const styles=swatch?getComputedStyle(swatch):null;
  const background=styles?.backgroundColor;
  const color=background&&background!=='transparent'&&background!=='rgba(0, 0, 0, 0)'?background:styles?.borderTopColor||'#476e5a';
  return {text:row.textContent.trim().replace(/\s+/g,' '),color};
 }).filter(item=>item.text);
 const footer=legend.length?20+legend.length*24:0;
 const clone=plot.cloneNode(true);
 // Interactive pointer hit areas belong to the web page, not the exported image.
 clone.querySelectorAll('.wa-curve-drag-target').forEach(node=>node.remove());
 // Inline text presentation so an SVG also opens correctly outside the website.
 const originals=plot.querySelectorAll('text');
 const copies=clone.querySelectorAll('text');
 originals.forEach((original,i)=>{
  const computed=getComputedStyle(original);
  copies[i].setAttribute('font-family',computed.fontFamily||'Arial, sans-serif');
  if(!copies[i].hasAttribute('font-size'))copies[i].setAttribute('font-size',computed.fontSize||'14px');
  if(!copies[i].hasAttribute('fill'))copies[i].setAttribute('fill',computed.fill||'#253b32');
 });
 const fullHeight=height+header+footer;
 clone.setAttribute('xmlns',SVG_NS);
 clone.setAttribute('viewBox','0 '+(-header)+' '+width+' '+fullHeight);
 clone.setAttribute('width',width);
 clone.setAttribute('height',fullHeight);
 clone.removeAttribute('class');
 clone.removeAttribute('role');
 const backdrop=createSvgNode('rect',{x:bounds.x,y:-header,width,height:fullHeight,fill:'#ffffff'});
 clone.insertBefore(backdrop,clone.firstChild);
 clone.insertBefore(createSvgNode('text',{
  x:bounds.x+20,y:-14,fill:'#204a3a','font-family':'Arial, Helvetica, sans-serif',
  'font-size':17,'font-weight':700
 },title),backdrop.nextSibling);
 legend.forEach((item,i)=>{
  const y=bounds.y+height+24+i*24;
  clone.appendChild(createSvgNode('rect',{
   x:bounds.x+22,y:y-11,width:13,height:13,rx:2,fill:item.color,
   stroke:'#a5b5ac','stroke-width':.5
  }));
  clone.appendChild(createSvgNode('text',{
   x:bounds.x+43,y,fill:'#395747','font-family':'Arial, Helvetica, sans-serif',
   'font-size':12
  },item.text));
 });
 const source=new XMLSerializer().serializeToString(clone);
 return {source,width,height:fullHeight};
}
async function makePng({source,width,height}){
 const vector=new Blob([source],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(vector);
 try{
  const bitmap=new Image();
  await new Promise((resolve,reject)=>{
   bitmap.onload=resolve;
   bitmap.onerror=()=>reject(new Error('This browser could not render the SVG as PNG.'));
   bitmap.src=url;
  });
  const scale=2;
  const canvas=document.createElement('canvas');
  canvas.width=Math.round(width*scale);
  canvas.height=Math.round(height*scale);
  const ctx=canvas.getContext('2d');
  if(!ctx)throw new Error('Canvas rendering is unavailable.');
  ctx.fillStyle='#ffffff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
  return await new Promise((resolve,reject)=>
   canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('PNG conversion failed.')),'image/png')
  );
 }finally{URL.revokeObjectURL(url);}
}
function saveBlob(blob,name){
 const link=document.createElement('a');
 const url=URL.createObjectURL(blob);
 link.href=url;
 link.download=name;
 document.body.appendChild(link);
 link.click();
 link.remove();
 // Revoke after the browser has started processing the download.
 window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}

/** Works with the immediately surrounding figure/plot container.
 * SVG files carry axes, active cursor and legend; browser-only hit areas are removed.
 * Copy PNG uses image clipboard data, while Copy SVG copies editable XML markup.
 */
export default function PlotExportToolbar({fileBase,title,noun='plot'}){
 const root=useRef(null);
 const [status,setStatus]=useState('');
 const getPlot=()=>exportableSvg(root.current?.parentElement?.querySelector('svg'),title);
 const perform=async action=>{
  setStatus('');
  try{
   const exported=getPlot();
   if(action==='save-svg'){
    saveBlob(new Blob([exported.source],{type:'image/svg+xml;charset=utf-8'}),fileBase+'.svg');
    setStatus('SVG saved.');
   }else if(action==='copy-svg'){
    if(!navigator.clipboard?.writeText)throw new Error('SVG text copying is unavailable in this browser. Save the SVG file instead.');
    await navigator.clipboard.writeText(exported.source);
    setStatus('SVG markup copied. Paste into a text or SVG editor.');
   }else if(action==='save-png'){
    const blob=await makePng(exported);
    saveBlob(blob,fileBase+'.png');
    setStatus('High-resolution PNG saved.');
   }else if(action==='copy-png'){
    if(!navigator.clipboard?.write||typeof ClipboardItem==='undefined')
     throw new Error('PNG copying is unavailable in this browser. Save the PNG file instead.');
    // Construct the ClipboardItem during the click gesture for Safari compatibility.
    const png=makePng(exported);
    await navigator.clipboard.write([new ClipboardItem({'image/png':png})]);
    setStatus('PNG copied. Paste it into a document or slide.');
   }
  }catch(error){setStatus(error.message||'Export failed. Try saving the file instead.');}
 };
 return <div className="wa-plot-export" ref={root}>
  <details className="wa-plot-export-menu">
   <summary aria-label={'Copy or save '+title+' as PNG or SVG'}>Copy or save {noun} <span>PNG / SVG</span></summary>
   <div className="wa-plot-export-actions">
    <button type="button" onClick={()=>perform('copy-png')}>Copy PNG</button>
    <button type="button" onClick={()=>perform('save-png')}>Save PNG</button>
    <button type="button" onClick={()=>perform('copy-svg')}>Copy SVG code</button>
    <button type="button" onClick={()=>perform('save-svg')}>Save SVG</button>
   </div>
   <p>PNG is 2× resolution. SVG stays editable and scalable. “Copy SVG code” copies SVG markup as text.</p>
  </details>
  {status&&<p className="wa-plot-export-status" role="status">{status}</p>}
 </div>;
}
