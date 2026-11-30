import {chromium} from "playwright-core";
import os from "node:os";
import path from "node:path";
const browser=await chromium.launch({channel:"msedge"});
const sizes=[[320,568],[390,844],[844,390],[768,1024],[1024,768],[1366,768],[1920,1080],[3440,1440]];
const pages=["/","/workbench","/workbench?mode=03_image_edit","/resources","/resources?view=output","/settings","/image-reader"];
const issues=[];
try {
for (const route of pages) {
 const page=await browser.newPage();
 await page.goto("http://127.0.0.1:18290"+route);
 for(const [width,height] of sizes){
 await page.setViewportSize({width,height});await page.waitForTimeout(220);
 const result=await page.evaluate(()=>{
 const out=[...document.querySelectorAll("button,a,input,textarea,[role=combobox],summary")].filter(e=>{
 if(e.closest("[inert],[hidden],dialog:not([open])")||getComputedStyle(e).visibility==="hidden")return false;
 const r=e.getBoundingClientRect();if(!r.width||!r.height||r.right<=0)return false;
 for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement)if(["scroll","auto"].includes(getComputedStyle(p).overflowX)&&p.scrollWidth>p.clientWidth+2)return false;
 return r.right>innerWidth+2;
 }).slice(0,4).map(e=>e.id||e.className?.toString().slice(0,30));
 return {scroll:document.documentElement.scrollWidth,out};
 });
 if(result.scroll>width+1||result.out.length)issues.push({route,width,...result});
 if(width===320||width===844)await page.screenshot({path:path.join(os.tmpdir(),"lite-fit-"+pages.indexOf(route)+"-"+width+".png")});
 }
 await page.close()
}
console.log(JSON.stringify(issues)); if(issues.length)process.exitCode=1
}finally{await browser.close()}
