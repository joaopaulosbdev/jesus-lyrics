export type Monitor={id:string,name:string,width:number,height:number,operator:boolean}
export type Target='projection'|'stage'

export function destination(target:Target,external:string[],projection:string,stage:string){
  // Uma saída pública ausente pode ter sido renumerada ao reconectar o cabo.
  if(target==='stage'&&stage==='auto'&&!['auto','window',...external].includes(projection)) return 'window'
  const audience=projection==='auto'?external.find(id=>id!==stage):projection
  const returnScreen=stage==='auto'?external.find(id=>id!==audience):stage
  const id=target==='projection'?audience:returnScreen===audience?undefined:returnScreen
  return id&&external.includes(id)?id:'window'
}
