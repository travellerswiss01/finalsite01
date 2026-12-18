"""Read-only browser gate for a local storefront. No cart mutations or orders."""
import json, sys, time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

base=sys.argv[1].rstrip('/')
assert urlparse(base).hostname=='127.0.0.1'
out=Path(sys.argv[2] if len(sys.argv)>2 else 'card-results')
out.mkdir(exist_ok=True,parents=True)
root=Path(__file__).resolve().parent.parent
articles=json.loads((root/'src/blog-content.json').read_text(encoding='utf8'))
blog=['/blogs/aus-dem-laedeli/'+a['handle'] for a in articles if a['isPublished']]
paths=['/','/sortiment','/geschenkkoerbe','/geschenk-konfigurator','/saisonales',
 '/sortiment?kategorie=Essig%20%26%20Balsamico','/sortiment?kategorie=S%C3%A4fte',
 '/sortiment?kategorie=Spezialit%C3%A4ten','/sortiment?kategorie=D%C3%B6rrfr%C3%BCchte','/sortiment?kategorie=Backwaren',
 '/suche?q=Apfel','/essigakademie','/essigakademie/manufaktur','/essigakademie/geschmacksatlas',
 '/essigakademie/essigfinder','/essigakademie/essigfinder?gericht-finden=1&dish=salad','/produkte/apfelessig','/produkte/apfelbalsamico','/produkte/sussmost',
 '/blogs/aus-dem-laedeli',*blog]
widths=[320,360,390,430,768,1440]
audit=r"""() => {
 const q=(s,n=document)=>Array.from(n.querySelectorAll(s))
 const rect=e=>e.getBoundingClientRect()
 const errors=[],urls=[]
 const cards=q('article[data-card]')
 const check=(v,s)=>{if(!v)errors.push(s)}
 check(document.documentElement.scrollWidth<=innerWidth+1,'page overflow')
 check(q('.journal-body [style],.product-card [style]').every(n=>!n.getAttribute('style').trim()),'inline styles')
 check(q('.product-form').every(f=>f.closest('[data-card],.product-detail')),'non-standard form')
 const ids=q('[id]').map(e=>e.id)
 check(new Set(ids).size===ids.length,'duplicate ids '+ids.filter((v,i)=>ids.indexOf(v)!==i))
 for(const card of cards){
  const handle=card.dataset.card
  const a=card.querySelector('.pc-title a')
  const root=rect(card)
  const c=getComputedStyle(card)
  const btn=card.querySelector('.pc-buy,.pc-choice label')
  const img=card.querySelector('.pc-media img')
  const panel=card.closest('details.discovery-choice')
  if(panel&&!panel.open)continue
  if(panel)check(card.checkVisibility()&&root.height>0,handle+' hidden panel card')
  check(root.width>=125,handle+' narrow '+root.width)
  check(c.borderTopWidth==='0px'&&c.boxShadow==='none',handle+' frame')
  check(a&&getComputedStyle(a).textDecorationLine==='none',handle+' link decoration')
  check(!card.querySelector('.pc-title a[style]')||!a.style.cssText,handle+' style')
  check(btn&&rect(btn).height>=43.9,handle+' small target')
  if(btn&&!btn.disabled)check(getComputedStyle(btn).backgroundColor==='rgb(9, 13, 12)',handle+' colour '+getComputedStyle(btn).backgroundColor)
  check(img&&img.complete&&img.naturalWidth>0,handle+' photo')
  check(card.querySelector('.pc-price').textContent.includes('CHF')||card.textContent.includes('Preis folgt'),handle+' price')
  const id=card.querySelector('[name=id],[data-gift-variant]')?.value.split('/').pop()||card.querySelector('[data-cart-add]')?.dataset.cartAdd
  check(a.pathname==='/produkte/'+handle&&new URL(a.href).searchParams.get('variant')===id,handle+' mismatch '+id)
  urls.push(a.pathname+a.search)
  for(const item of q('.pc-title,.pc-size,.pc-price,.pc-buy,.pc-choice,.pc-info,.product-form,.pc-copy',card)){
   const box=rect(item)
   check(item.scrollWidth-item.clientWidth<2&&box.left>=root.left-1&&box.right<=root.right+1,handle+' spill '+item.className)
  }
  for(const sel of q('select',card))for(const opt of sel.options)urls.push('/produkte/'+handle+'?variant='+opt.value.split('/').pop())
 }
 for(const x of q('.journal-body a[href^="/produkte/"]'))urls.push(x.pathname+x.search)
 for(const btn of q('.product-detail .product-form button[data-purchase-label],.gift-builder-summary .button,.catalog-filter .button')){
  if(!btn.disabled) check(getComputedStyle(btn).backgroundColor==='rgb(9, 13, 12)','detail CTA')
 }
 return {count:cards.length,errors,urls,domMs:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd)}
}"""
results={'cases':[],'panels':[],'errors':[],'links':{},'variants':[]}
targets=set()
def check(ok,label):
 if not ok:results['errors'].append(label)
def capture(p,sel,prefix,w):
 l=p.locator(sel).first
 l.evaluate("e=>e.scrollIntoView({block:'start',behavior:'instant'})")
 p.mouse.move(0,0)
 p.screenshot(path=out/(prefix+'-'+str(w)+'.png'))
def exercise(p):
 for c in p.locator('.product-card').all():
  handle=c.get_attribute('data-card')
  for opt in c.locator('select option:enabled').all():
   sku=opt.get_attribute('value')
   c.locator('select').select_option(value=sku)
   price=opt.get_attribute('data-price')
   check(c.locator('.pc-price').inner_text()==price,handle+' price '+sku)
   check(c.locator('[data-pc-link]').first.get_attribute('href').endswith('?variant='+sku),handle+' link '+sku)
   check(c.locator('[data-photo]').get_attribute('href')==opt.get_attribute('data-image'),handle+' photo '+sku)
   check(c.locator('.pc-buy').is_enabled()==(opt.get_attribute('data-available')=='true'),handle+' availability '+sku)
   results['variants'].append({'handle':handle,'id':sku,'price':price})
 p.keyboard.press('Tab')
 for selector in ['.pc-photo','.pc-title a','.pc-picker select','.pc-buy']:
  l=p.locator(selector).first
  l.focus()
  check(l.evaluate("e=>e.matches(':focus-visible')&&getComputedStyle(e.closest('.pc-picker')||e).outlineStyle==='solid'"),'focus '+selector)
 p.locator('.pc-photo').first.press('Enter')
 check(p.locator('.pc-lightbox').is_visible(),'zoom')
 p.keyboard.press('Escape')
 check(p.locator('.pc-photo').first.evaluate("e=>document.activeElement===e"),'return focus')
def gift(p):
 tile=p.locator('[data-gift-item][data-card=apfelessig]')
 tile.locator('[data-gift-select]').check()
 tile.locator('select').select_option(index=1)
 opt=tile.locator('option:checked')
 check(tile.locator('[data-pc-link]').first.get_attribute('href').endswith(opt.get_attribute('value').split('/')[-1]),'gift link')
 check(tile.locator('img').get_attribute('src').startswith(opt.get_attribute('data-image')),'gift image')
 tile.locator('[data-gift-quantity]').fill('2')
 check(p.locator('[data-gift-total]').inner_text().endswith(f"{2*float(opt.get_attribute('data-price')):.2f}"),'gift quantity')
 p.locator('#GiftSearch').fill('Birnel')
 check(not tile.is_visible(),'gift filter')
 p.locator('#GiftSearch').fill('')
 tile.locator('[data-gift-select]').uncheck()
with sync_playwright() as pw:
 b=pw.chromium.launch()
 results['browser']='Chromium '+b.version
 p=b.new_page(locale='de-CH',reduced_motion='reduce')
 p.on('pageerror',lambda e:results['errors'].append('js '+str(e)[:150]))
 p.set_default_timeout(6000)
 for path in paths:
  try:
   p.set_viewport_size({'width':1440,'height':900})
   r=p.goto(base+path,wait_until='domcontentloaded',timeout=24000)
   check(r.status==200,path+' '+str(r.status))
   p.evaluate("""() => {document.querySelectorAll('.pc-photo img').forEach(e=>e.loading='eager')}""")
   p.evaluate("document.fonts.ready")
   for w in widths:
    p.set_viewport_size({'width':w,'height':900})
    p.evaluate("new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))")
    p.evaluate("Promise.all([...document.querySelectorAll('.pc-photo img')].map(i=>i.decode().catch(()=>null)))")
    if path=='/':
     # The compact cards show a plus until the shopper opens the size picker.
     for picker in p.locator('.pc-options').all():
      picker.evaluate('e=>e.open=false')
      toggle=picker.locator('summary')
      box=toggle.bounding_box()
      check(bool(box and box['width']>=44 and box['height']>=44),f'{w} compact control')
      toggle.press('Enter')
      check(picker.locator('.pc-buy').is_visible(),f'{w} compact purchase path')
    row=p.evaluate(audit)
    targets.update(row.pop('urls'))
    for err in row.pop('errors'):check(False,f'{path} {w}: {err}')
    if path=='/':
     # Named details form an exclusive group. Inspect each panel while it is open.
     panels=p.locator('details.discovery-choice').all()
     check(len(panels)>=6,'missing discovery panels')
     for panel in reversed(panels):
      panel.evaluate('e=>e.open=true')
      tile=panel.locator('article[data-card]')
      check(tile.is_visible(),f'{w} hidden choice')
      result=p.evaluate(audit)
      targets.update(result['urls'])
      for err in result['errors']:check(False,f'panel {w}: {err}')
      results['panels'].append({'width':w,'name':tile.get_attribute('data-layout')})
    if path in blog:
     expected=len(next(a['purchase'] for a in articles if a['handle']==path.split('/')[-1]))
     check(row['count']==expected,path+' missing cards')
    if '?gericht-finden=' in path or path in ['/','/sortiment','/essigakademie','/geschenkkoerbe','/geschenk-konfigurator']:
     check(row['count']>0,path+' no cards')
    results['cases'].append({'path':path,'width':w,**row})
    if path==blog[1] and w in (390,1440):results['cases'][-1]['journalHeight']=round(p.locator('.journal-buy').bounding_box()['height'],1)
    if w in (390,1440):
     if path==blog[1]:capture(p,'.journal-buy','nachher-3',w)
     if path=='/sortiment':capture(p,'.pc-grid','nachher-1',w)
     if path=='/':
      capture(p,'[data-layout=genusswelt-kochen]','nachher-0',w)
      capture(p,'.pc-trio','start',w)
     if path=='/essigakademie':capture(p,'.pc-grid','akademie',w)
     if path=='/geschenk-konfigurator':capture(p,'.pc-grid','konfigurator',w)
   if path in blog:
    for link in p.locator('.journal-article a[href^="#journal-buy-"]').all():
     check(p.locator(link.get_attribute('href')).count()==1,path+' anchor')
   if path=='/sortiment':exercise(p)
   if path=='/geschenk-konfigurator':gift(p)
   print(path,row['count'],len(results['errors']),flush=True)
  except Exception as error:
   check(False,path+' '+str(error)[:250])
 for path in sorted(targets):
  r=p.request.get(base+path)
  html=r.text()
  valid=r.status==200 and 'class="product-detail' in html
  if '?variant=' in path:
   import re
   sku=path.split('=')[-1]
   valid=valid and bool(re.search(r'<option value="'+sku+r'"[^>]* selected|name="id" type="hidden" value="'+sku+'"',html))
  check(valid,'link '+path)
  results['links'][path]=r.status
 b.close()
(out/'layout.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
print(len(results['cases']),'layouts',len(targets),'links',len(results['errors']),'errors',results['errors'][:6])
sys.exit(bool(results['errors']))
