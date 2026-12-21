import {lan} from './web'
import {start} from './service'

if(process.argv[2]==='interfaces') console.log(JSON.stringify(lan()))
else start(__dirname+'/public').then(data=>console.log(JSON.stringify(data)))
  .catch(()=>{console.log(JSON.stringify({error:'Porta 17361 indisponível.'}));process.exitCode=1})
