const {chromium, expect} = require('@playwright/test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { mkdir } = require('node:fs/promises')
const {randomUUID} = require('node:crypto')
const out=path.resolve(process.argv[2] ?? 'test-results/defense')
const base='http://127.0.0.1:3110'
const authBase='https://defense-demo.example.test'
const owners={client:randomUUID(),admin:randomUUID()}
const rows=new Map()
function installFixture(context, initialRole){
  let role=initialRole
  return context.route(authBase+'/**',async route=>{
    const url=new URL(route.request().url())
    const request=route.request()
    const reply=(value,status=200)=>route.fulfill({status,json:value,headers:{'Access-Control-Allow-Origin':base}})
    if(request.method()==='OPTIONS') return route.fulfill({status:204,headers:{
      'Access-Control-Allow-Origin':base,'Access-Control-Allow-Methods':'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers':request.headers()['access-control-request-headers']??'*',
    }})
    if(url.pathname==='/auth/v1/token'){
      const input=request.postDataJSON()
      role=input.email.startsWith('admin.')?'admin':'client'
      const user={id:owners[role],aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}}
      return reply({access_token:randomUUID(),refresh_token:randomUUID(),token_type:'bearer',expires_in:3600,user})
    }
    if(url.pathname==='/auth/v1/logout') return route.fulfill({status:204,headers:{'Access-Control-Allow-Origin':base}})
    if(url.pathname==='/rest/v1/profiles') return reply({role})
    if(url.pathname!=='/rest/v1/pockets') return reply({error:'Unexpected fixture path'},404)
    if(request.method()==='POST'){
      assert.equal(role,'client')
      const row={...request.postDataJSON(),id:randomUUID(),amount_rubles:0,owner_id:owners.client}
      rows.set(row.id,row)
      return reply({id:row.id},201)
    }
    const id=url.searchParams.get('id')?.slice(3)
    const list=[...rows.values()].filter(row=>(!id||row.id===id)&&(role==='admin'||row.owner_id===owners[role]))
    if(request.method()==='GET') return reply(list)
    return reply({error:'Unexpected fixture method'},405)
  })
}
async function signIn(browser, role){
  const context=await browser.newContext({viewport:{width:430,height:900}})
  await installFixture(context)
  const p=await context.newPage()
  await p.goto(base)
  await p.getByLabel('Почта').fill(role+'.'+randomUUID()+'@example.test')
  await p.getByLabel('Пароль').fill(randomUUID())
  await p.getByRole('button',{name:'Войти'}).click()
  return {context,p}
}
async function main(){
  await mkdir(out,{recursive:true})
  const b=await chromium.launch()
  try{
    const browserCheck=await b.newContext()
    const api=browserCheck.request
    const stages=['empty','started','started','halfway','halfway','close','close','reached','exceeded','close']
    const responses=[]
    for(const [index,stage] of stages.entries()){
      const response=await api.post(base+'/api/pocket-progress?stage='+stage)
      const value=await response.json()
      assert.equal(response.status(),200)
      assert.equal(value.source,'fixture')
      responses.push(`${index+1}. ${stage} — ${value.text}`)
    }
    const invalid=await api.post(base+'/api/pocket-progress?stage=invalid')
    assert.equal(invalid.status(),400)
    console.log(responses.join('\n'))
    console.log('HTTP fixture: 10/10; invalid stage: 400')
    const {context:clientContext,p:client}=await signIn(b,'client')
    await expect(client.getByRole('heading',{name:'Счета'})).toBeVisible()
    await client.getByRole('link',{name:'Новый кармашек'}).click()
    await client.getByLabel('Название').fill('Учебная поездка')
    await client.getByLabel('Сколько нужно, ₽').fill('7000')
    await client.getByRole('button',{name:'Создать кармашек'}).click()
    await expect(client.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
    await client.reload()
    await expect(client.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
    await expect(client.getByRole('link',{name:'Настройки кармашка'})).toBeVisible()
    const detailUrl=client.url()
    const progress=client.getByRole('region',{name:'Прогресс кармашка'})
    let release
    const hold=new Promise(resolve=>{ release=resolve })
    await client.route('**/api/pocket-progress?*',async route=>{ await hold; await route.continue() },{times:1})
    await progress.getByRole('button',{name:'Объяснить прогресс'}).click()
    await expect(progress.getByText('Готовим объяснение…')).toBeVisible()
    release()
    await expect(progress.getByText('Учебная заглушка · без вызова ИИ')).toBeVisible()
    await expect(progress.getByText(/До цели 7/)).toBeVisible()
    await client.screenshot({path:path.join(out,'клиент-и-объяснение.png'),fullPage:true})
    await client.route('**/api/pocket-progress?*',route=>route.fulfill({status:503}),{times:1})
    await progress.getByRole('button',{name:'Объяснить прогресс'}).click()
    await expect(progress.getByText('Объяснение ИИ недоступно · обычный расчёт')).toBeVisible()
    await client.route('**/api/pocket-progress?*',route=>route.fulfill({json:{source:'calculation',reason:'timeout',text:'Копить ещё не начали, впереди вся сумма.'}}),{times:1})
    await progress.getByRole('button',{name:'Повторить объяснение'}).click()
    await expect(progress.getByText('Модель не ответила вовремя · обычный расчёт')).toBeVisible()
    await client.screenshot({path:path.join(out,'резервный-расчёт.png'),fullPage:true})
    await progress.getByRole('button',{name:'Повторить объяснение'}).click()
    await expect(progress.getByText('Учебная заглушка · без вызова ИИ')).toBeVisible()
    const {context:adminContext,p:admin}=await signIn(b,'admin')
    await expect(admin.getByRole('heading',{name:'Все учебные кармашки'})).toBeVisible()
    await admin.goto(detailUrl)
    await expect(admin.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
    await expect(admin.getByText('Учебный администратор · только просмотр')).toBeVisible()
    await expect(admin.getByRole('link',{name:'Настройки кармашка'})).toHaveCount(0)
    await expect(admin.getByRole('button',{name:'Объяснить прогресс'})).toHaveCount(0)
    await admin.screenshot({path:path.join(out,'учебный-администратор.png'),fullPage:true})
    if(process.env.DEFENSE_VIDEO==='1'){
      for(const [role,context] of [['client',clientContext],['admin',adminContext]]){
        const recording=await b.newContext({
          viewport:{width:430,height:900},
          storageState:await context.storageState(),
          recordVideo:{dir:out,size:{width:430,height:900}},
        })
        await installFixture(recording,role)
        const page=await recording.newPage()
        await page.goto(detailUrl)
        await expect(page.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
        if(role==='client'){
          await page.getByRole('button',{name:'Объяснить прогресс'}).click()
          await expect(page.getByText('Учебная заглушка · без вызова ИИ')).toBeVisible()
        }
        await page.waitForTimeout(3000)
        const video=page.video()
        const originalPath=await video.path()
        await recording.close()
        const {rename}=require('node:fs/promises')
        await rename(originalPath,path.join(out,'демо-'+role+'.webm'))
      }
    }
    console.log('Chromium: synthetic client and admin, create / reload, loading / fixture / unavailable / timeout / retry')
  } finally {await b.close()}
}
main().catch(error=>{console.error(error.message);process.exitCode=1})
