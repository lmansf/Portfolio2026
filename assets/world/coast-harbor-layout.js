import {spatialLayout} from './spatial-village-layout.js';
export const harborPerch=spatialLayout.villagePerch,harborRoutes=spatialLayout.villageRoutes,harborCourts=spatialLayout.villageCourts,harborBanks=spatialLayout.banks,harborLayout=spatialLayout;
export const harborPaths=()=>harborRoutes.map(r=>r.p.map(p=>p.slice(0,2)));
