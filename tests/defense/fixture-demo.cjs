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
  let role=initialRole, user, writes=0
  return context.route(authBase+'/**',async route=>{
    const url=new URL(route.request().url())
    const request=route.request()
    const reply=(value,status=200)=>route.fulfill({status,json:value,headers:{'Access-Control-Allow-Origin':base}})
    if(request.method()==='OPTIONS') return route.fulfill({status:204,headers:{
      'Access-Control-Allow-Origin':base,'Access-Control-Allow-Methods':'GET,POST,PUT,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers':request.headers()['access-control-request-headers']??'*',
    }})
    if(url.pathname==='/auth/v1/token'){
      const input=request.postDataJSON()
      role=input.email.startsWith('admin.')?'admin':'client'
      user={id:owners[role],aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}}
      return reply({access_token:randomUUID(),refresh_token:randomUUID(),token_type:'bearer',expires_in:3600,user})
    }
    if(url.pathname==='/auth/v1/user'){
      if(request.method()==='PUT'){
        const data=request.postDataJSON().data
        assert.equal(role,'client')
        assert.deepEqual(Object.keys(data),['kei_shoes_v1'])
        if(++writes===1) return reply({message:'fixture denial'},403)
        user.user_metadata=data
      }
      return reply(user)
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
    if(role==='client'&&list.length===1&&id){
      if(request.method()==='PATCH'){Object.assign(list[0],request.postDataJSON());return reply({id})}
      if(request.method()==='DELETE'&&list[0].amount_rubles===0){rows.delete(id);return reply({id})}
    }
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
    await client.setViewportSize({width:393,height:852})
    const tap=name=>client.getByRole('button',{name,exact:true}).click()
    const nav=name=>client.getByRole('link',{name,exact:true}).click()
    const shot=async name=>{
      await client.evaluate(async()=>{
        await document.fonts.ready
        await Promise.all([...document.images].map(img=>img.decode()))
      })
      assert.equal(await client.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
      await client.screenshot({path:path.join(out,name+'.png'),fullPage:true})
    }
    await expect(client.getByText('Сегодня можно',{exact:true})).toBeVisible()
    await shot('01-home')
    await client.setViewportSize({width:320,height:780})
    await shot('home-320')
    await client.setViewportSize({width:393,height:852})
    await tap('Можно мне…?')
    await shot('02-chat')
    await tap('Не сейчас')
    await tap('На главную')
    await tap('Можно мне…?')
    await tap('Почему можно?')
    await expect(client.getByText(/Учебная заглушка/)).toBeVisible()
    await tap('Беру')
    await shot('03-take')
    await tap('Оплатить телефоном')
    await shot('04-confirm')
    await tap('Списать иначе')
    await shot('05-sources')
    await tap('Готово')
    await tap('Готово')
    await expect(client.getByRole('alert').filter({hasText:'Не удалось сохранить'})).toBeVisible()
    await tap('Готово')
    await expect(client.getByText('Записала кроссовки')).toBeVisible()
    await client.reload()
    await expect(client.getByText('Записала кроссовки')).toBeVisible()
    await expect(client.getByLabel('Сегодня можно')).toContainText('1 000')
    await shot('06-after')
    await tap('Списать иначе')
    await client.getByText('Всё из «Свободно»').click()
    await tap('Готово')
    await tap('Готово')
    await expect(client.getByLabel('Сегодня можно')).toContainText('870')
    await nav('История')
    await expect(client.getByText('Записала кроссовки')).toHaveCount(1)
    await shot('07-history')
    await nav('Счета')
    await expect(client.getByText(/13\s*000\s*₽/)).toBeVisible()
    await nav('Ещё')
    await tap('Начать учебную покупку заново')
    await expect(client.getByText('Начать учебную покупку заново')).toHaveCount(0)
    await nav('Кэи')
    await expect(client.getByLabel('Сегодня можно')).toContainText('1 200')
    await nav('Счета')
    await expect(client.getByRole('heading',{name:'Счета'})).toBeVisible()
    await client.getByRole('link',{name:'Новый кармашек'}).click()
    await client.setViewportSize({width:393,height:860})
    await expect(client.getByText('Рассказать Кэи словами')).toBeVisible()
    await shot('10-empty')
    await tap('Рассказать Кэи словами')
    await client.getByLabel('На что откладываем?').fill('Концерт 4 500 ₽')
    await tap('Заполнить поля')
    await expect(client.getByText(/С двух зарплат по/)).toBeVisible()
    await client.getByLabel('К какой дате').fill('2027-12-12')
    await client.getByRole('heading',{name:'Новый кармашек'}).click()
    await shot('11-plan')
    await tap('Создать кармашек')
    await expect(client.getByText('Кармашек «Концерт» создан')).toBeVisible()
    assert.equal([...rows.values()][0].target_date,'2027-12-12')
    await shot('12-created')
    await tap('Отменить')
    await expect(client.getByText('Кармашки · 7')).toBeVisible()
    assert.equal(rows.size,0)
    await nav('Новый кармашек')
    await tap('Поездка')
    await client.getByRole('button',{name:/Иконка и цвет/}).click()
    await tap('Фиолетовый')
    await client.getByRole('button',{name:/из каталога/}).click()
    await tap('Поезд')
    await shot('13-style')
    await tap('Сохранить')
    await client.getByLabel('Название').fill('Поездка')
    await client.getByLabel('Сколько нужно, ₽').fill('7000')
    await client.getByRole('button',{name:'Создать кармашек'}).click()
    await client.getByRole('link',{name:/Поездка/}).click()
    await nav('Настройки кармашка')
    await client.getByLabel('Название').fill('Учебная поездка')
    await shot('14-edit')
    await tap('Сохранить')
    await expect(client.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
    await client.reload()
    await expect(client.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
    await expect(client.getByRole('link',{name:'Настройки кармашка'})).toBeVisible()
    await expect(client.locator('h1 .goal-icon')).toHaveAttribute('style',/train.svg/)
    await shot('15-detail')
    const detailUrl=client.url()
    await nav('Назад к счетам')
    await expect(client.getByText('Кармашки · 8')).toBeVisible()
    await expect(client.getByLabel('Баланс')).toContainText('63 190')
    await expect(client.getByText('Мои цели')).toHaveCount(0)
    await shot('08-accounts')
    await client.getByRole('link',{name:/Учебная поездка/}).click()
    await expect(client.getByRole('heading',{name:'Учебная поездка'})).toBeVisible()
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
    await tap('Пополнить')
    await client.getByLabel('Сумма',{exact:true}).fill('18001')
    await expect(client.getByText('Недостаточно денег')).toBeVisible()
    await expect(client.getByRole('button',{name:'Пополнить'})).toBeDisabled()
    await shot('16-over')
    await client.getByLabel('Сумма',{exact:true}).fill('3500')
    await tap('Пополнить')
    await shot('17-confirm')
    await client.getByRole('button',{name:/Переложить 3/}).click()
    await expect(client.getByLabel('Баланс')).toContainText('3 500')
    await client.reload()
    await expect(client.getByLabel('Баланс')).toContainText('3 500')
    await progress.getByRole('button',{name:'Объяснить прогресс'}).click()
    await expect(progress.getByText(/Половина пути/)).toBeVisible()
    await expect(client.locator('.goal-next')).toContainText('3 500')
    await shot('18-half')
    await nav('Назад к счетам')
    await expect(client.getByLabel('Баланс')).toContainText('63 190')
    await tap('Страница 2')
    await client.getByRole('link',{name:/Еда/}).click()
    await tap('Переложить')
    await tap('Свободно')
    await shot('19-picker')
    await client.getByRole('button',{name:/Свободно/}).click()
    await client.getByLabel('Сумма',{exact:true}).fill('500')
    await tap('Переложить')
    await client.getByRole('button',{name:/Переложить 500/}).click()
    await expect(client.getByLabel('Баланс')).toContainText('6 800')
    await shot('20-food')
    await nav('Назад к счетам')
    await expect(client.getByLabel('Баланс')).toContainText('63 190')
    await nav('История')
    await expect(client.getByText('Еда → Свободно')).toBeVisible()
    await shot('21-history')
    for(const [state,text] of [['loading','Готовим объяснение'],['error','ИИ недоступно'],['timeout','не ответила вовремя']]){
      await client.goto(detailUrl+'?llm='+state)
      await expect(progress.getByRole('status')).toContainText(text)
      await shot('llm-'+state)
    }
    await client.goto(detailUrl)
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
