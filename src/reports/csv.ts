function cell(value:string|number){
  const raw=String(value)
  const safe=/^\s*[=+@-]/.test(raw)?"'"+raw:raw
  return '"'+safe.replaceAll('"','""')+'"'
}
export function downloadCsv(name:string,lines:(string|number)[][]){
  const text=lines.map(row=>row.map(cell).join(';')).join('\r\n')
  const file=new Blob(['\uFEFF',text],{type:'text/csv;charset=utf-8'})
  const link=document.createElement('a')
  link.href=URL.createObjectURL(file)
  link.download=name+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
