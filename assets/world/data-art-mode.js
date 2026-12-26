import {dataEstuaryId} from './data-estuary-plan.js';
// E geometry is retained and its art is a separate opt-in, so exact audited
// layout and visual controls can be replayed without affecting production.
const mode=typeof location!=='undefined'?new URLSearchParams(location.search).get('dataArt'):typeof process!=='undefined'?process.env.DATA_ART:null;
export const dataPrecinctArt=['E','F'].includes(dataEstuaryId)&&mode==='precinct';
export const dataHeadwaterArt=['E','F'].includes(dataEstuaryId)&&(mode==='on'||mode==='precinct');
