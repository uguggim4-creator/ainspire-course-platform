import {chromium,metrics,overlay,writeFile} from './helpers.mjs';
const browser=await chromium.launch({headless:true});
const pages=['a-focus-theater','b-study-notebook','c-curriculum-sidebar','d-calm-steps','e-studio-editorial'];
const results=[];
for(const name of pages){for(const width of [1440,390]){
const page=await browser.newPage({viewport:{width,height:width===1440?1000:844}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('http://127.0.0.1:8125/design-variations-20261028/'+name+'.html');await page.evaluate(()=>document.fonts.ready);
const base=await metrics(page);
await page.screenshot({path:`docs/design-qa/final/${name}-${width}-base.png`,fullPage:true});
await overlay(page);await page.screenshot({path:`docs/design-qa/final/${name}-${width}-base-grid.png`,fullPage:true});await overlay(page,false);
await page.locator('#search').fill('없는자료');const empty=await page.locator('#empty').isVisible();
await page.locator('#search').fill('실습');const matches=await page.locator('.resource:visible').count();
await page.locator('#search').fill('');await page.locator('[data-material="0"]').first().click();
await page.locator('dialog').waitFor({state:'visible'});
const material=await metrics(page);
await page.screenshot({path:`docs/design-qa/final/${name}-${width}-material.png`,fullPage:true});
await overlay(page);await page.screenshot({path:`docs/design-qa/final/${name}-${width}-material-grid.png`,fullPage:true});await overlay(page,false);
if(name.startsWith('d-'))await page.locator('.material-toc a[href=\"#practice\" ]').click();await page.locator('#practice-note').fill('QA 테스트: 고립감과 측광');await page.locator('#practice-check').check();
const saved=await page.locator('#practice-saved').textContent();await page.locator('#practice-note').scrollIntoViewIfNeeded();await page.screenshot({path:`docs/design-qa/final/${name}-${width}-practice.png`,fullPage:true});await page.getByRole('button',{name:'학습자료 닫기'}).click();
await page.locator('[data-material="0"]').first().click();if(name.startsWith('d-'))await page.locator('.material-toc a[href=\"#practice\" ]').click();const restored=await page.locator('#practice-note').inputValue();await page.getByRole('button',{name:'학습자료 닫기'}).click();
await page.locator('.done').click();const done=await page.locator('.done').textContent();
if(name.startsWith('b-')){await page.locator('[data-tab="notes"]').click();await page.locator('#note').fill('QA 노트 저장');await page.reload();await page.locator('[data-tab="notes"]').click();if(await page.locator('#note').inputValue()!=='QA 노트 저장')errors.push('note not persisted');}
if(name.startsWith('d-')){await page.locator('[data-step="4"]').click();if(!await page.locator('#next').isDisabled())errors.push('last step next enabled');}
results.push({name,width,base,material,empty,matches,saved,restored,done,errors});await page.close();
}}
await writeFile('docs/design-qa/final/results.json',JSON.stringify(results,null,2));await browser.close();console.log(JSON.stringify(results.map(r=>({name:r.name,width:r.width,overflow:r.base.scrollWidth>r.width,materialOverflow:r.material.scrollWidth>r.width,errors:r.errors,empty:r.empty,matches:r.matches,restored:r.restored,done:r.done})),null,2));


