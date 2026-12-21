import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

// O dpkg precisa receber cada diretório antes dos arquivos que ficam nele.
test('o pacote Debian inclui as pastas e permissões de execução',()=>{
  const {version}=JSON.parse(readFileSync('package.json','utf8'))
  const deb=readFileSync(process.env.JL_DEB||'release/jesus-lyrics_'+version+'_amd64.deb')
  assert.equal(deb.toString('ascii',0,8),'!<arch>\n')
  let offset=8
  while(offset<deb.length){
    const name=deb.toString('ascii',offset,offset+16).trim()
    const size=Number(deb.toString('ascii',offset+48,offset+58))
    assert.ok(Number.isSafeInteger(size)&&size>0)
    offset+=60
    if(name.replace(/\/$/,'')==='data.tar.gz'){
      const tar=gunzipSync(deb.subarray(offset,offset+size))
      const dirs=new Set(['','.'])
      const executables=new Set<string>()
      for(let p=0;p<tar.length&&tar[p];){
        const path=tar.toString('utf8',p,p+100).split('\0')[0].replace(/^\.\//,'').replace(/\/$/,'')
        const mode=parseInt(tar.toString('ascii',p+100,p+108),8)
        const length=parseInt(tar.toString('ascii',p+124,p+136),8)
        const parent=path.split('/').slice(0,-1).join('/')
        assert.ok(dirs.has(parent),'Diretório ausente antes de '+path)
        if(tar[p+156]===53) dirs.add(path)
        else if(mode&0o111) executables.add(path)
        p+=512+Math.ceil(length/512)*512
      }
      assert.ok(executables.has('usr/bin/jesus-lyrics'))
      assert.ok(executables.has('usr/lib/Jesus Lyrics/network-runtime/node'))
      return
    }
    offset+=size+size%2
  }
  assert.fail('Arquivo data.tar.gz ausente')
})
