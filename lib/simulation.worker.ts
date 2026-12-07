import { simulate, type Model } from './simulation'
self.onmessage = (event:MessageEvent<Model>) => { try {const run=simulate(event.data, progress=>self.postMessage({type:'progress',progress}));self.postMessage({type:'complete',run})} catch(error) {self.postMessage({type:'error',message:error instanceof Error?error.message:'Simulation failed.'})} }
