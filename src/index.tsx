'use client'
import { createRoot } from 'react-dom/client'
import {useState,useEffect} from 'react'

import {questions,choices,branches,oath} from './data'
const titles=['Personnel record','Declaration','Orders and allegiance','Operational judgement','Review answers']
function Upload({confirmed}:{confirmed:boolean}){
 const [value,setValue]=useState(0)
 useEffect(()=>{
   if(confirmed)return
   const start=performance.now()
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
   const timer=setInterval(()=>{
     const percent=Math.min(99,Math.floor((performance.now()-start)/55))
     setValue(reduced && percent<99 ? Math.floor(percent/20)*20 : percent)
     if(percent===99)clearInterval(timer)
   },50)
   return ()=>clearInterval(timer)
 },[confirmed])
 const n=confirmed?100:value
 return <div className={confirmed?'sending confirmed':'sending'}>
   <div className="readout">
     <h2>Uploading evaluation</h2>
     <div className="amount" aria-hidden="true">{n}<span>%</span></div>
   </div>
   <div className="uplink" role="progressbar" aria-label="Submission progress" aria-valuenow={n} aria-valuemin={0} aria-valuemax={100}>
     <div style={{transform:'scaleX('+n/100+')'}}/>
   </div>
   <p role="status">{confirmed?'Transmission complete.':n<20?'Opening a secure channel…':n<80?'Sending your record to the Imperial Security Bureau…':'Awaiting confirmation from the Bureau…'}</p>
 </div>
}
export default function Page(){
const [confirmed,setConfirmed]=useState(false)
let [a,A]=useState<string[]>(Array(15).fill('')),[step,S]=useState(0),[id,I]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[filed,markFiled]=useState(false),[editing,D]=useState(false)
useEffect(()=>{try{let draft=JSON.parse(sessionStorage.getItem('sovereign-isb-evaluation-v1')||'null');if(draft){A(draft.a);S(draft.step);I(draft.id);return}}catch{}I(crypto.randomUUID())},[])
useEffect(()=>{if(id&&!filed)try{sessionStorage.setItem('sovereign-isb-evaluation-v1',JSON.stringify({a,step,id}))}catch{}},[a,step,id,filed])
function set(i:number,v:string){A(a.map((x,j)=>i===j?v:x));E('')}
function go(n:number){S(n);E('');window.scrollTo(0,0)}
let group=step===0?0:step===1?1:step<8?2:step<13?3:4
let i=step+2
let opts=step===1?oath:choices[step-8]?.slice(1)
function options(j:number,list:string[]){return <><div className={j===2?'branches':'options'}>{list.map(x=><label key={x} className="choice"><input type="radio" name={'q'+j} required checked={a[j]===x||x==='Other'&&a[j].startsWith('Other: ')} onChange={()=>set(j,x==='Other'?'Other: ':x)}/>{x}</label>)}</div>{a[j].startsWith('Other: ')&&<input aria-label="Specify other" placeholder="Please specify" required pattern=".*\S.*" maxLength={140} value={a[j].slice(7)} onChange={e=>set(j,'Other: '+e.target.value)}/>}</>}
async function proceed(){
if(busy||filed)return
if(!step&&(!a[0].trim()||!a[1].trim())||step>1&&step<8&&!a[i].trim()){E('Enter your response to continue.');return}
if(step<13){go(editing?13:step+1);D(false);return}
setConfirmed(false);B(true);E('');window.scrollTo(0,0)
const delay=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))
const minimum=delay(5500)
const controller=new AbortController()
const timeout=setTimeout(()=>controller.abort(),35000)
try{let r=await fetch('https://sovereign-isb.bracedgardenia16.chatgpt.site/submit',{credentials:'omit',signal:controller.signal,method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({answers:a,id})});if(!r.ok||(await r.json()).received!==true)throw Error()
try{sessionStorage.removeItem('sovereign-isb-evaluation-v1')}catch{}
await minimum
setConfirmed(true)
await delay(500)
markFiled(true)
A(Array(15).fill(''))
}catch{E('Couldn’t confirm submission. Your answers are still here. Try again.')}finally{clearTimeout(timeout);B(false)}}
return <><header><a className="brand" href="./"><img src="./favicon.svg" width="39" alt=""/>SOVEREIGN</a><span className="sub">IMPERIAL ROLEPLAY</span><a className="discord" href="https://discord.gg/Rg9PGBFxuz" target="_blank" rel="noopener noreferrer" aria-label="Join Sovereign on Discord"><img width="22" height="22" src="./discord.svg" alt=""/>Discord</a></header>
<main className={busy||filed?"transmitting":undefined}><aside><div className="eyebrow"><b/>Imperial Security Bureau</div><h1>Imperial Loyalty<br/>Evaluation</h1></aside>
<section>
{busy||filed ? <div className="transmission">
  <div className="meta"><span>ISB Data Link</span><span>REF {id.slice(0,8).toUpperCase()}</span></div>
  {filed ? <div className="receipt" role="status">
    <div className="seal"><img alt="" src="./favicon.svg"/></div>
    <div className="filed">Transmitted to the Empire</div>
    <h2>Glory to the Empire.</h2>
    <p>Thank you for completing your loyalty test. The Imperial Security Bureau has received your report and will contact you after review.</p>
    <p>If you have any questions, speak to your trainer or evaluating officer.</p>
  </div> : <Upload confirmed={confirmed}/>}
</div> : <>
<div className="meta"><span>{step===13?'Final review':'Section 0'+(group+1)+' / 04'}</span><span>{['Identification','Oath','Scenario '+(step-1)+' of 6','Question '+(step-7)+' of 5','Confirm'][group]}</span></div>
<div className="track">{[0,1,2,3].map(x=><div key={x} className={group>=x?'lit':''}/>)}</div>
<h2>{titles[group]}</h2>
<form onSubmit={e=>{e.preventDefault();proceed()}}>
{step===0&&<><p>Report for your loyalty check. State your service details and identify the officer conducting this evaluation.</p>
<label>{questions[0]}<input required maxLength={150} value={a[0]} placeholder="Voss, Sergeant, Shock" onChange={e=>set(0,e.target.value)}/></label>
<label>Evaluating officer<input required maxLength={150} value={a[1]} placeholder="e.g. Andrew" onChange={e=>set(1,e.target.value)}/></label>
<fieldset><legend>Branch of service</legend>{options(2,branches)}</fieldset></>}
{step>0&&step<13&&<fieldset><legend className="scenario">{questions[i]}</legend>{opts?options(i,opts):<><p>Explain your first action, who you’d notify and why. If you need to verify an order, say how.</p><textarea required aria-label="Your response" maxLength={3000} placeholder="State your response…" value={a[i]} onChange={e=>set(i,e.target.value)}/></>}</fieldset>}
{step===13&&<><p>Your full report, including written answers, goes to the private #compnor-computer channel in Sovereign | COMPNOR on Discord. Only use character details.</p>{questions.map((q,j)=><article key={q}><button className="edit" type="button" onClick={()=>{D(true);go(Math.max(0,j-2))}}>Edit</button>{q}<p>{a[j]||'Not stated'}</p></article>)}</>}
{error&&<p role="alert">{error}</p>}<div className="actions">{step>0&&<button type="button" disabled={busy} onClick={()=>{go(editing?13:step-1);D(false)}}>Back</button>}<button className="primary" disabled={busy||!id}>{editing?'Save changes':step===13?'Submit evaluation':step===12?'Review answers':'Continue'}</button></div>
</form></>}</section></main><footer><span>Coded by Andrew · Artwork by Alex (@starleks)</span></footer></>}

createRoot(document.getElementById('app')!).render(<Page/>)

