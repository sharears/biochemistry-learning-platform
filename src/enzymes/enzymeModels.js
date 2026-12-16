export const michaelisMenten=(s,km,vmax)=>vmax*s/(km+s);
export const hillRate=(s,k,vmax,n)=>vmax*s**n/(k**n+s**n);
export function inhibitionParameters(km,vmax,ratio,mode){
 const a=mode==='uncompetitive'?1:1+ratio;
 const b=mode==='competitive'?1:mode==='mixed'?1+ratio/2:1+ratio;
 return {km:km*a/b,vmax:vmax/b};
}
export const phosphorylatedFraction=(kinase,phosphatase)=>kinase/(kinase+phosphatase);
export const cleavedFraction=(rate,time)=>1-Math.exp(-rate*time);
export const syntheticRates=[.5,1,2,4,8,12,20].map((s,i)=>({s,v:michaelisMenten(s,4,100)+[.3,-.7,1.1,-.8,.8,-.5,.4][i]}));
export const fitError=(km,vmax)=>Math.sqrt(syntheticRates.reduce((sum,p)=>sum+(p.v-michaelisMenten(p.s,km,vmax))**2,0)/syntheticRates.length);
