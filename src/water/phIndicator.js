/** Identical approximate universal indicator stops to Chapter 4.
 * These indicate pH as a pedagogical color scale, not a literal indicator
 * absorbance/chemical color in the modeled acid/base solutions.
 */
export const PH_STOPS=[
 [0,'#d83a3a'],[2,'#e64a35'],[4,'#ef8332'],[5,'#f4c341'],
 [6,'#e3d943'],[7,'#39a94d'],[8,'#28a698'],[10,'#247bb5'],
 [11,'#4054b4'],[12,'#6948ab'],[14,'#903da7']
];
export const PH_GRADIENT='linear-gradient(to right,'+PH_STOPS.map(([p,c])=>c+' '+(p/14*100).toFixed(3)+'%').join(',')+')';
export function phIndicatorColor(ph){
 const value=Math.max(0,Math.min(14,Number(ph)));
 const k=PH_STOPS.findIndex(([p])=>value<=p);
 if(k<=0)return PH_STOPS[0][1];
 const [p1,c1]=PH_STOPS[k], [p0,c0]=PH_STOPS[k-1], t=(value-p0)/(p1-p0);
 return '#'+[1,3,5].map(i=>{
  const a=parseInt(c0.slice(i,i+2),16),b=parseInt(c1.slice(i,i+2),16);
  return Math.round(a+(b-a)*t).toString(16).padStart(2,'0');
 }).join('');
}
export function phTextColor(hex){
 const luminance=[1,3,5].map(i=>{
  const c=parseInt(hex.slice(i,i+2),16)/255;
  return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
 }).reduce((sum,c,i)=>sum+c*[.2126,.7152,.0722][i],0);
 return (luminance+.05)/(.021+.05)>1.05/(luminance+.05)?'#18332d':'#fff';
}
export function phChipStyle(ph){const backgroundColor=phIndicatorColor(ph);return {backgroundColor,color:phTextColor(backgroundColor)};}
