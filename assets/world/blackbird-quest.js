// Entirely fictional, session-local portfolio encounter. No persistence,
// network, device access, authentication, SQL, eval, or real order execution.
export const SIM_COMMAND='send fraud orders';
export const DEMO_PACKETS=Object.freeze([
 Object.freeze({id:'Z1',source:'Zoo',label:'Guest admission',color:0x83c5b2,result:'accepted'}),
 Object.freeze({id:'Z2',source:'Zoo',label:'Safari reservation',color:0xe4bd77,result:'accepted'}),
 Object.freeze({id:'Z3',source:'Zoo',label:'Member entry',color:0x84a4d6,result:'accepted'}),
 Object.freeze({id:'B1',source:'Blackbird',label:'Fictional fraud test',color:0xe88a79,result:'flagged'})
]);
export function createBlackbirdQuest(){
 let clue=false,sweeping=false,revealed=false,holding=false,awake=false,sent=false,arrived=false,reviewing=false,done=false;
 function diagnose(){if(!holding){clue=true;return 'Physical key missing. For backup, see Lighthouse.';}return awake?'Blackbird ready.':'Bring the physical key closer to Owl OS.';}
 function beginBeacon(){if(!clue||sweeping||revealed)return false;sweeping=true;return true;}
 function completeBeacon(){if(!sweeping)return false;sweeping=false;revealed=true;return true;}
 function collectRing(){if(!revealed||holding)return false;holding=true;return true;}
 function setAwake(on){awake=!!on&&holding;return awake;}
 function returnRing(){holding=false;awake=false;}
 function execute(text){if(!holding||!awake)return {ok:false,message:'Physical key missing or too far away.'};if(typeof text!=='string'||text.trim()!==SIM_COMMAND)return {ok:false,message:'Only the single fictional demo command is available.'};if(sent)return {ok:false,message:'Demo packets already queued at Data; inspect them there.'};sent=true;return {ok:true,message:'Fictional test packet dispatched to Data.'};}
 function markSignalArrived(){if(!sent)return false;arrived=true;return true;}
 function startReview(){if(!sent||!arrived||reviewing)return false;reviewing=true;done=false;return true;}
 function finishReview(){if(!reviewing)return false;reviewing=false;done=true;return true;}
 return {diagnose,beginBeacon,completeBeacon,collectRing,setAwake,returnRing,execute,markSignalArrived,startReview,finishReview,get state(){return {stage:done?'done':sent?'sent':awake?'awake':holding?'holding':revealed?'revealed':sweeping?'sweeping':clue?'clue':'locked',clueSeen:clue,missingKey:clue&&!holding,sweeping,revealed,holding,awake,sent,arrived,reviewing,done};}};
}
