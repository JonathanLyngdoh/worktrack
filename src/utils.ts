export const tz='Asia/Kolkata';
export function dateKey(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
export function localMonth(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit'}).format(d)}
export function fmtTime(v:any){if(!v)return '—';const d=v?.toDate?v.toDate():new Date(v);return new Intl.DateTimeFormat('en-IN',{timeZone:tz,hour:'2-digit',minute:'2-digit'}).format(d)}
export function fmtDate(key:string){const d=new Date(`${key}T00:00:00+05:30`);return new Intl.DateTimeFormat('en-IN',{timeZone:tz,day:'2-digit',month:'short',year:'numeric'}).format(d)}
export function minutesBetween(a:any,b:any){const x=a?.toDate?a.toDate():new Date(a);const y=b?.toDate?b.toDate():new Date(b);return Math.max(0,Math.floor((y.getTime()-x.getTime())/60000))}
export function duration(m=0){return `${Math.floor(m/60)}h ${m%60}m`}
export function haversine(lat1:number,lon1:number,lat2:number,lon2:number){const r=6371000,p=Math.PI/180;const a=Math.sin((lat2-lat1)*p/2)**2+Math.cos(lat1*p)*Math.cos(lat2*p)*Math.sin((lon2-lon1)*p/2)**2;return 2*r*Math.asin(Math.sqrt(a))}
