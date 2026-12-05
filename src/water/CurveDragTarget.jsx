import React,{useRef} from 'react';

/** Transparent pointer/keyboard target placed over a scientific SVG plot.
 * The parent owns the model and is the single source of truth for its value.
 * Coordinates are converted from screen pixels to viewBox units, so dragging
 * also works with responsive and horizontally scrollable graphs.
 */
export default function CurveDragTarget({
 left,right,top,bottom,value,min,max,step,onChange,fromX,label,valueText
}){
 const dragging=useRef(false);
 const clamp=n=>Math.max(min,Math.min(max,n));
 const fromEvent=event=>{
  const svg=event.currentTarget.ownerSVGElement;
  if(!svg)return null;
  const bounds=svg.getBoundingClientRect(),box=svg.viewBox.baseVal;
  if(!bounds.width)return null;
  const svgX=box.x+(event.clientX-bounds.left)*box.width/bounds.width;
  const clippedX=Math.max(left,Math.min(right,svgX));
  return clamp(fromX?fromX(clippedX):min+(clippedX-left)/(right-left)*(max-min));
 };
 const update=event=>{
  const next=fromEvent(event);
  if(next!==null)onChange(next);
 };
 const down=event=>{
  if(event.button!==undefined&&event.button!==0)return;
  dragging.current=true;
  event.currentTarget.setPointerCapture?.(event.pointerId);
  update(event);
 };
 const keydown=event=>{
  let next;
  if(event.key==='ArrowRight'||event.key==='ArrowUp')next=clamp(value+step);
  else if(event.key==='ArrowLeft'||event.key==='ArrowDown')next=clamp(value-step);
  else if(event.key==='Home')next=min;
  else if(event.key==='End')next=max;
  else return;
  event.preventDefault();
  onChange(next);
 };
 return <rect x={left} y={top} width={right-left} height={bottom-top}
  className="wa-curve-drag-target" fill="transparent" role="slider" tabIndex={0}
  aria-label={label} aria-valuemin={min} aria-valuemax={max}
  aria-valuenow={Number(value.toFixed(3))} aria-valuetext={valueText}
  onPointerDown={down}
  onPointerMove={event=>{if(dragging.current)update(event);}}
  onPointerUp={event=>{dragging.current=false;if(event.currentTarget.hasPointerCapture?.(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);}}
  onPointerCancel={()=>{dragging.current=false;}}
  onLostPointerCapture={()=>{dragging.current=false;}}
  onKeyDown={keydown}
  style={{touchAction:'none',cursor:'crosshair',outline:'none'}}/>;
}

/** Power of ten along the dilution charts, including a separate 0 M endpoint. */
export function dilutionPowerFromX(svgX,left,width,pureX){
 const lastX=left+width;
 return svgX<=lastX?14*(svgX-left)/width:14+(svgX-lastX)/(pureX-lastX);
}
export function concentrationFromPower(power){
 return power>=14.5?0:Number((10**(-Math.max(0,Math.min(14,power)))).toPrecision(5));
}
export function dilutionPower(concentration){
 return concentration===0?15:Math.max(0,Math.min(14,-Math.log10(concentration)));
}
