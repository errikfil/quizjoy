import assert from 'node:assert/strict';
import {HubConnectionBuilder} from '@microsoft/signalr';
const base='http://localhost:5080';
const response=await fetch(base+'/api/sessions',{method:'POST'});assert.equal(response.status,200);
const {pin,hostToken}=await response.json();
const host=new HubConnectionBuilder().withUrl(base+'/hubs/quiz').build();
const player=new HubConnectionBuilder().withUrl(base+'/hubs/quiz').build();
let state;const waiters=[];
host.on('State',s=>{state=s;for(const wake of waiters.splice(0))wake()});
async function waitFor(test){const end=Date.now()+5000;while(!test(state)){if(Date.now()>end)throw Error('State timeout');await new Promise(r=>{waiters.push(r);setTimeout(r,50)})}}
try {await host.start();await player.start();await host.invoke('Watch',pin,hostToken);
await assert.rejects(()=>player.invoke('Start',pin,'invalid'));
await player.invoke('Join',pin,'Smoke Player');await waitFor(s=>s?.leaderboard.length===1);
await host.invoke('Start',pin,hostToken);await waitFor(s=>s?.phase==='question');
await player.invoke('Answer',pin,1);await waitFor(s=>s?.leaderboard[0].score===1000);
await assert.rejects(()=>player.invoke('Answer',pin,1));
await host.invoke('Finish',pin,hostToken);await waitFor(s=>s?.phase==='finished');
console.log('PASS: join, host authorization, real-time question, scoring, duplicate rejection, finish');
}finally{await player.stop();await host.stop()}
