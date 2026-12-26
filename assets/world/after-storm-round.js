// Fictional local arcade-only state prototype. Never imported by normal world.
// Scene/UI integration intentionally follows review of chosen island; pure
// reducer keeps normal world data and all persistence out of round state.
const RULES=Object.freeze({magazine:5,reloadSeconds:1.35,playerHearts:2,echoHearts:2,contactGrace:1.05,maxFrame:.10});
export {RULES};
export const ARCADE_DESKTOP_HINT=Object.freeze([['WASD / ↑←↓→','Move'],['Q / E','Look'],['Shift','Roll'],['Click','Arcade action'],['Esc','Exit']]);
export const ARCADE_MOBILE_HINT=Object.freeze(['Move','Look','Roll','Arcade action','Exit']);
export function newRound(){return{mode:'normal',round:0,hearts:0,magazine:0,reloading:0,score:0,time:0,grace:0,gliding:false,echoes:{},effects:[],restoring:false};}
const begin=(s)=>({...newRound(),mode:'active',round:s.round+1,hearts:RULES.playerHearts,magazine:RULES.magazine});
export function arcadeControl(state,action){
 if(state.mode==='normal')return 'normal';
 if(action==='exit'||action==='pause'||action==='resume'||action==='restart')return 'mode';
 if(state.mode!=='active')return 'blocked';
 return ['move','look','roll','arcade-action'].includes(action)&&!state.gliding?'mode':'blocked';
}
export function reduceRound(s,event){
 // effects are command outputs for a future adapter, never direct DOM or
 // scene mutations. Every event yields only round-local state.
 const next={...s,effects:[]};
 if(event.type==='OFFER'&&s.mode==='normal')return{...next,mode:'offered'};
 if(event.type==='DECLINE'&&s.mode==='offered')return{...next,mode:'normal'};
 if(event.type==='START'&&s.mode==='offered')return{...begin(s),effects:['capture-world','clear-held-input','apply-arcade-style']};
 if(event.type==='EXIT'&&s.mode!=='normal')return{...newRound(),round:s.round,restoring:true,effects:['clear-held-input','cancel-round-effects','restore-world']};
 if(event.type==='RESTORED'&&s.mode==='normal'&&s.restoring)return{...next,restoring:false};
 if(event.type==='RESTART'&&s.mode==='ended')return{...begin(s),effects:['clear-held-input','cancel-round-effects','reset-arena-at-safe-point']};
 if(event.type==='PAUSE'&&s.mode==='active')return{...next,mode:'paused',effects:['clear-held-input']};
 if(event.type==='RESUME'&&s.mode==='paused')return{...next,mode:'active',effects:['clear-held-input']};
 if(s.mode!=='active')return next;
 if(event.type==='TICK'){
  const dt=Math.min(RULES.maxFrame,Math.max(0,Number(event.dt)||0));const reload=Math.max(0,s.reloading-dt);
  return{...next,time:s.time+dt,reloading:reload,magazine:s.reloading>0&&reload===0?RULES.magazine:s.magazine,grace:Math.max(0,s.grace-dt),effects:s.reloading>0&&reload===0?['reload-ready']:[]};
 }
 if(event.type==='ACT'&&!s.gliding&&s.reloading===0&&s.magazine>0){const count=s.magazine-1;return{...next,magazine:count,reloading:count===0?RULES.reloadSeconds:0,effects:count?['show-arcade-light']:['show-arcade-light','start-refill']};}
 if(event.type==='ADD_ECHO'&&!s.gliding&&typeof event.id==='string'&&event.id&&!Object.hasOwn(s.echoes,event.id))return{...next,echoes:{...s.echoes,[event.id]:RULES.echoHearts}};
 // Hits are purely fictional game events emitted by the future arcade
 // scene adapter; no physical-realism parameters are modeled here.
 if(event.type==='ECHO_HIT'&&Object.hasOwn(s.echoes,event.id)&&s.echoes[event.id]>0){const hearts=s.echoes[event.id]-1;return{...next,echoes:{...s.echoes,[event.id]:hearts},score:s.score+(hearts===0?1:0),effects:[hearts===0?'echo-dissolve':'echo-react']};}
 if(event.type==='OWL_CONTACT'&&!s.gliding&&s.grace===0){const hearts=s.hearts-1;return{...next,hearts,mode:hearts===0?'ended':'active',grace:RULES.contactGrace,effects:hearts===0?['clear-held-input','show-score']:['owl-react']};}
 if(event.type==='CLIFF_GLIDE')return{...next,gliding:true,effects:['clear-held-input','downward-glide-only']};
 if(event.type==='SAFE_RETURN'&&s.gliding)return{...next,gliding:false,grace:RULES.contactGrace,effects:['restore-safe-ground','clear-held-input']};
 return next;
}
