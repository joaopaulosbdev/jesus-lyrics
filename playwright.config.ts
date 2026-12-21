import {defineConfig} from '@playwright/test'
export default defineConfig({
  testDir:'src',
  testIgnore:'**/database/**',
  webServer:{ command:'npm run dev', url:'http://localhost:1420',reuseExistingServer:true },
  use:{baseURL:'http://localhost:1420',channel:process.platform==='win32'?'msedge':'chromium',
    storageState:{cookies:[],origins:[{origin:'http://localhost:1420',
      localStorage:[{name:'jesus-lyrics.projection.v1',value:'{}'}]}]}}
})
