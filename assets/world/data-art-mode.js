import {dataEstuaryId} from './data-estuary-plan.js';
// E geometry is retained and its art is a separate opt-in, so exact audited
// layout and visual controls can be replayed without affecting production.
const mode=typeof location!=='undefined'?new URLSearchParams(location.search).get('dataArt'):typeof process!=='undefined'?process.env.DATA_ART:null;
export const dataPrecinctArt=['E','F','G'].includes(dataEstuaryId)&&(mode==='precinct'||mode==='waterworks'||(mode==='reservoir'||mode==='catchment'||(mode==='estuary'||(mode==='bluffs'||mode==='municipal'))));
export const dataHeadwaterArt=['E','F','G'].includes(dataEstuaryId)&&(mode==='on'||mode==='precinct'||mode==='waterworks'||(mode==='reservoir'||mode==='catchment'||(mode==='estuary'||(mode==='bluffs'||mode==='municipal'))));

export const dataWaterworksArt=dataEstuaryId==='F'&&mode==='waterworks';

export const dataReservoirArt=dataEstuaryId==='G'&&(mode==='reservoir'||mode==='catchment'||(mode==='estuary'||(mode==='bluffs'||mode==='municipal')));

export const dataCatchmentArt=dataEstuaryId==='G'&&(mode==='catchment'||(mode==='estuary'||(mode==='bluffs'||mode==='municipal')));

export const dataEstuaryArt=dataEstuaryId==='G'&&(mode==='estuary'||(mode==='bluffs'||mode==='municipal'));

export const dataBluffsArt=dataEstuaryId==='G'&&(mode==='bluffs'||mode==='municipal');

export const dataMunicipalArt=dataEstuaryId==='G'&&mode==='municipal';
