/** Persistent, responsive desktop sidebar sizing.
 * Keep enough room for the lesson even if a saved width is opened
 * in a smaller browser window.
 */
export const SIDEBAR_WIDTH_KEY='biochem-course-sidebar-width-v1';
export const DEFAULT_SIDEBAR_WIDTH=258;
export const MIN_SIDEBAR_WIDTH=210;
export const MAX_SIDEBAR_WIDTH=480;
export const MIN_MAIN_WIDTH=520;
export function clampSidebarWidth(width,viewportWidth){
 const available=Number.isFinite(viewportWidth)?Math.max(MIN_SIDEBAR_WIDTH,viewportWidth-MIN_MAIN_WIDTH):MAX_SIDEBAR_WIDTH;
 const max=Math.min(MAX_SIDEBAR_WIDTH,available);
 const value=Number.isFinite(width)?width:DEFAULT_SIDEBAR_WIDTH;
 return Math.round(Math.max(MIN_SIDEBAR_WIDTH,Math.min(max,value)));
}
export function parseStoredSidebarWidth(saved){
 if(saved===null||saved==='')return DEFAULT_SIDEBAR_WIDTH;
 const value=Number(saved);
 return Number.isFinite(value)?clampSidebarWidth(value,Infinity):DEFAULT_SIDEBAR_WIDTH;
}
