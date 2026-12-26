// Review-only original art mode on the selected geometry; old frozen variants
// and all published/default worlds remain exactly as before.
import {morphologyId} from './signal-morphology-layout.js';
export const nautilusArt=()=>morphologyId==='nautilus'&&typeof location!=='undefined'&&new URLSearchParams(location.search).get('nautilusArt')==='on';

export const signalQuayArt=()=>nautilusArt()&&new URLSearchParams(location.search).get('quay')==='on';

export const signalTerraceArt=()=>signalQuayArt()&&new URLSearchParams(location.search).get('terrace')==='on';

export const keeperBeaconArt=()=>signalTerraceArt()&&new URLSearchParams(location.search).get('beacon')==='on';

export const signalPanoramaArt=()=>signalTerraceArt()&&new URLSearchParams(location.search).get('panorama')==='on';

export const signalRidgewatchArt=()=>signalPanoramaArt()&&new URLSearchParams(location.search).get('ridgewatch')==='on';

export const signalFieldworkArt=()=>signalRidgewatchArt()&&new URLSearchParams(location.search).get('fieldwork')==='on';

export const signalWindwardArt=()=>signalFieldworkArt()&&new URLSearchParams(location.search).get('windward')==='on';

export const signalEmberstoneArt=()=>signalWindwardArt()&&new URLSearchParams(location.search).get('emberstone')==='on';

export const signalCoastlineArt=()=>signalEmberstoneArt()&&new URLSearchParams(location.search).get('coastline')==='on';
