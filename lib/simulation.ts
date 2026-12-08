import { Parser } from 'expr-eval'

export type Distribution = 'constant' | 'uniform' | 'normal' | 'triangular' | 'bernoulli' | 'discrete'
export type Variable = { id: string; name: string; description: string; unit: string; distribution: Distribution; a: number; b: number; c: number; round: boolean; weights: string }
export type Output = { id: string; name: string; formula: string; unit: string }
export type Model = { name: string; variables: Variable[]; outputs: Output[]; trials: number; seed: number }
export type Trial = Record<string, number>
export type Run = { model: Model; trials: Trial[]; engine: string; completedAt: string }
export type ChartSettings = { title: string; xTitle: string; yTitle: string; bins: number; color: string; threshold: number; showThreshold: boolean; showMedian: boolean; type?: 'histogram' | 'cumulative' | 'scatter'; xField?: string; yField?: string; annotation?: { value: number; label: string }; opacity?: number; lineWidth?: number; showGrid?: boolean; histogramScale?: 'count' | 'percent'; xViewport?: { min: number; max: number } }
export type ChartStyle = { color: string; opacity: number; lineWidth: number; showGrid: boolean }
export type ChartStylePreset = { id: string; name: string; style: ChartStyle }
export type ChartView = { id: string; name: string; chart: ChartSettings; outputId: string }
export type Project = { model: Model; run: Run | null; chart: ChartSettings; outputId: string; chartViews?: ChartView[]; chartPresets?: ChartStylePreset[] }
export const ENGINE = 'mulberry32 / 1.0'
export const defaultChart: ChartSettings = { title: 'Distribution of profit', xTitle: 'Profit ($)', yTitle: 'Number of trials', bins: 30, color: '#5468d4', threshold: 0, showThreshold: true, showMedian: true }
const variable = (id:string,name:string,distribution:Distribution,a:number,b:number,c=0,unit='',round=false):Variable => ({id,name,description:'',unit,distribution,a,b,c,round,weights:'0:1, 1:1'})
export const launchModel: Model = { name:'Product launch profit', trials:10000, seed:12345, variables:[variable('units_sold','Units sold','triangular',800,1200,2000,'units',true),variable('unit_price','Unit price','uniform',45,65,0,'$'),variable('unit_cost','Unit cost','triangular',25,32,44,'$')], outputs:[{id:'profit',name:'Profit',formula:'units_sold * (unit_price - unit_cost) - 25000',unit:'$'}] }
export const timeModel:Model = {name:'Project completion time', trials:10000,seed:12345,variables:[variable('design','Design','triangular',5,8,12,'days'),variable('build','Build','triangular',12,18,30,'days'),variable('review','Review','uniform',3,7,0,'days')],outputs:[{id:'duration',name:'Completion time',formula:'design + build + review',unit:'days'}]}
export const blankModel:Model = {name:'Untitled project',trials:10000,seed:12345,variables:[variable('x','Input','constant',1,0)],outputs:[{id:'result',name:'Result',formula:'x',unit:''}]}
export function makeProject(model:Model):Project { const m=structuredClone(model); return {model:m,run:null,chart:{...defaultChart,title:`Distribution of ${m.outputs[0].name.toLowerCase()}`,xTitle:`${m.outputs[0].name}${m.outputs[0].unit ? ` (${m.outputs[0].unit})` : ''}`},outputId:m.outputs[0].id} }
export function validate(model:Model):string[] {
 const errors:string[]=[]; const ids=new Set<string>();
 if (!Number.isInteger(model.trials)||model.trials<1||model.trials>200000) errors.push('Trial count must be a whole number from 1 to 200,000.')
 if (!Number.isInteger(model.seed)||model.seed<0||model.seed>4294967295) errors.push('Seed must be a whole number from 0 to 4,294,967,295.')
 for(const v of model.variables){
  if(!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(v.id)||ids.has(v.id)||['__proto__','constructor','prototype','min','max','abs','round'].includes(v.id)) errors.push(`${v.name}: identifier must be unique and contain only letters, digits, and underscores.`); ids.add(v.id)
  if(![v.a,v.b,v.c].every(Number.isFinite)) errors.push(`${v.name}: parameters must be finite numbers.`)
  if(v.distribution==='uniform'&&v.a>=v.b) errors.push(`${v.name}: minimum must be less than maximum.`)
  if(v.distribution==='triangular'&&!(v.a<v.c&&v.a<=v.b&&v.b<=v.c)) errors.push(`${v.name}: use minimum ≤ most likely ≤ maximum, with minimum less than maximum.`)
  if(v.distribution==='normal'&&v.b<=0) errors.push(`${v.name}: standard deviation must be positive.`)
  if(v.distribution==='bernoulli'&&(v.a<0||v.a>1)) errors.push(`${v.name}: probability must be between 0 and 1.`)
  if(v.distribution==='discrete') {const w=parseWeights(v.weights); if(!w.length||w.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)||y<0)||(!Number.isFinite(w.reduce((s,[,y])=>s+y,0))||w.reduce((s,[,y])=>s+y,0)<=0)) errors.push(`${v.name}: enter values and nonnegative weights like 0:1, 1:2.`)}
 }
 for(const o of model.outputs){ if(!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(o.id)||ids.has(o.id)||['__proto__','constructor','prototype','min','max','abs','round'].includes(o.id)) errors.push(`${o.name}: output identifier must be unique.`); ids.add(o.id); try {const e=parser.parse(o.formula); const unknown=e.variables().filter(x=>!model.variables.some(v=>v.id===x)); if(unknown.length) errors.push(`${o.name}: unknown reference ${unknown.join(', ')}.`)}catch {errors.push(`${o.name}: invalid formula.`)} }
 if(!model.outputs.length) errors.push('Add at least one output.')
 return errors
}
export const parser = new Parser({operators:{logical:false,comparison:false,in:false,assignment:false,concatenate:false,conditional:false}})
parser.functions = {min: Math.min,max: Math.max,abs: Math.abs,round: Math.round}
parser.consts = {}
for (const key of Object.keys(parser.unaryOps)) if (!['-', '+', 'abs', 'round'].includes(key)) delete parser.unaryOps[key]
export function parseWeights(text:string):[number,number][] {const parts=text.split(',');if(parts.some(part=>{const pair=part.split(':');return pair.length!==2||pair.some(value=>value.trim()===''||!Number.isFinite(Number(value)))}))return [];return parts.map(part=>part.split(':').map(value=>Number(value.trim())) as [number,number])}
// Mulberry32: a deterministic 32-bit generator; input variables are sampled in model order.
export function rng(seed:number) {let a=seed>>>0; return ()=>{a=(a+0x6D2B79F5)|0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296}}
export function sample(v:Variable,random:()=>number) {let x=0; const u=random(); switch(v.distribution){case 'constant':x=v.a;break;case 'uniform':x=v.a+(v.b-v.a)*u;break;case 'triangular':{const f=(v.b-v.a)/(v.c-v.a);x=u<f?v.a+Math.sqrt(u*(v.c-v.a)*(v.b-v.a)):v.c-Math.sqrt((1-u)*(v.c-v.a)*(v.c-v.b));break}case 'normal':x=v.a+v.b*Math.sqrt(-2*Math.log(Math.max(u,Number.MIN_VALUE)))*Math.cos(2*Math.PI*random());break;case 'bernoulli':x=u<v.a?1:0;break;case 'discrete':{const w=parseWeights(v.weights);let target=u*w.reduce((s,[,n])=>s+n,0);x=w[w.length-1][0];for(const [value,weight] of w){target-=weight;if(target<0){x=value;break}}}} return v.round?Math.round(x):x }
export function simulate(model:Model, progress?:(n:number)=>void):Run {const errors=validate(model);if(errors.length)throw new Error(errors.join(' ')); const random=rng(model.seed), expressions=model.outputs.map(o=>parser.parse(o.formula)), trials:Trial[]=[]; for(let i=0;i<model.trials;i++){const row:Trial={};for(const v of model.variables){const value=sample(v,random);if(!Number.isFinite(value))throw new Error(`${v.name} produced an invalid number on trial ${i+1}.`);row[v.id]=value} model.outputs.forEach((o,j)=>{const n=expressions[j].evaluate(row);if(typeof n!=='number'||!Number.isFinite(n))throw new Error(`${o.name} produced an invalid number on trial ${i+1}.`);row[o.id]=n});trials.push(row); if(i%1000===0)progress?.(i/model.trials)}return {model:structuredClone(model),trials,engine:ENGINE,completedAt:new Date().toISOString()} }
export function percentile(sorted:number[],p:number){if(!sorted.length)return 0;const x=(sorted.length-1)*p,i=Math.floor(x);return sorted[i]+(sorted[Math.ceil(x)]-sorted[i])*(x-i)}
export function summary(values:number[]){const sorted=[...values].sort((a,b)=>a-b),mean=values.reduce((a,b)=>a+b,0)/values.length;return {count:values.length,mean,median:percentile(sorted,.5),p5:percentile(sorted,.05),p95:percentile(sorted,.95),min:sorted[0],max:sorted[sorted.length-1],sd:Math.sqrt(values.reduce((s,v)=>s+(v-mean)**2,0)/values.length)}}
export function histogram(values:number[],bins:number){if(!values.length)return [];const min=values.reduce((a,b)=>Math.min(a,b),Infinity),max=values.reduce((a,b)=>Math.max(a,b),-Infinity),span=max-min||1,width=span/bins;const result=Array.from({length:bins},(_,i)=>({start:min+i*width,end:min+(i+1)*width,count:0,mid:min+(i+.5)*width}));for(const v of values)result[Math.min(bins-1,Math.floor((v-min)/width))].count++;return result}
