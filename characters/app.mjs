
import {combine,statuses,currentStatus,filter,readLocal,saveLocal,groupVariants,groupPackages,collectionStats,galleryEntries,ratingAxes,ratingsOf,ratingPatch,feedbackReport} from "./model.mjs";
const $=id=>document.getElementById(id);
let local=readLocal(localStorage),items=[],packages=[],compare=false;
const activeVersions=new Map(),openDetails=new Set();
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const link=(text,url)=>{const a=node("a",text);a.href=url;return a};
const notice=t=>{$("notice").textContent=t;$("notice").hidden=!t};
function save(id,patch){local={...local,[id]:{...local[id],...patch}};if(!saveLocal(localStorage,local))notice("端末に保存できませんでした。管理データの保存を利用してください。")}
function picture(c,cls=""){const img=node("img");img.src=c.portrait;img.alt=c.name+(c.version?" / "+c.versionLabel:"");img.loading="lazy";if(cls)img.className=cls;img.addEventListener("error",()=>img.replaceWith(node("span","画像を読み込めません","image-error")));return img}
function ratingCount(){const n=feedbackReport(items,local).ratings.length;$("rating-count").textContent=n+" / "+items.length+" デザイン評価済み";$("feedback").disabled=n===0}
function ratingControl(c,axis){const label=node("label",ratingAxes[axis],"rating-field"),input=node("input");input.type="number";input.min="0";input.max="100";input.step="1";input.inputMode="numeric";input.placeholder="未評価";input.setAttribute("aria-label",c.name+" "+ratingAxes[axis]+"（0〜100）");const existing=ratingsOf(local,c.id)[axis];input.value=existing??"";input.addEventListener("change",()=>{if(!input.checkValidity()){input.reportValidity();input.value=ratingsOf(local,c.id)[axis]??"";return}save(c.id,ratingPatch(local,c.id,axis,input.value===""?null:Number(input.value)));ratingCount();if($("rating-filter").value)render()});label.append(input);return label}
function statusText(c){return statuses[currentStatus(c,local)]}
function card(c,group){
 const article=node("article",null,"card");article.dataset.id=c.id;article.dataset.family=group.id;
 const vis=link("",c.portrait);vis.className="visual"+(c.assetStatus==="transparent still"?" sprite":c.assetStatus==="background reference crop"?" reference":"");vis.setAttribute("aria-label",c.name+"の原画像を開く");vis.append(picture(c));article.append(vis);
 const body=node("div",null,"body"),title=node("div",null,"card-title"),name=node("h3",c.name),status=node("span",statusText(c),"status");status.dataset.status=currentStatus(c,local);title.append(name,status);body.append(title);const score=node("div",null,"score-panel");score.append(ratingControl(c,"score"),node("span","/ 100","score-scale"));body.append(score);
 if(c.role)body.append(node("p",c.role,"role"));
 if(c.version){if(compare){body.append(node("p",c.version+" · "+c.versionLabel,"version-caption"))}else{const versions=node("div",null,"versions");versions.setAttribute("aria-label","デザインバージョン");for(const v of group.variants){const b=node("button",null,"version");b.type="button";b.title=v.versionLabel;b.setAttribute("aria-label",v.version+" "+v.versionLabel);b.setAttribute("aria-pressed",String(v.id===c.id));b.append(picture(v),node("span",v.version));b.addEventListener("click",()=>{activeVersions.set(group.id,v.id);const next=card(v,group);article.replaceWith(next);next.querySelector("[aria-pressed=true]")?.focus()});versions.append(b)}body.append(versions,node("p",c.version+" · "+c.versionLabel,"version-caption"))}}
 const links=node("div",null,"links");const download=link("画像を取得",c.portrait);download.download=c.id+".webp";links.append(download);if(c.scene)links.append(link("関連観測","../photo/?scene="+encodeURIComponent(c.scene)));body.append(links);
 const details=node("details",null,"manage");details.open=openDetails.has(c.id);details.addEventListener("toggle",()=>{if(details.open)openDetails.add(c.id);else openDetails.delete(c.id)});details.append(node("summary","設定・表情・評価"));
 details.append(node("p",c.story,"story"),node("p",c.design,"design"));if(c.place)details.append(node("p",c.place,"design"));
 if(c.expressionSheet){const figure=node("figure",null,"expression-sheet");const a=link("",c.expressionSheet);const faces=node("img");faces.src=c.expressionSheet;faces.alt=c.name+"の表情参照";faces.loading="lazy";a.append(faces);figure.append(a,node("figcaption","表情参照（原画から抽出）"));details.append(figure);const d=link("表情参照を取得",c.expressionSheet);d.download=c.id+"-expressions.webp";details.append(d)}
 if(c.assetStatus==="background reference crop")details.append(node("p","背景付きデザイン参照・透過化未実施","asset-note"));
 const statusLabel=node("label","状態"),select=node("select");for(const [value,label] of Object.entries(statuses)){const o=node("option",label);o.value=value;select.append(o)}select.value=currentStatus(c,local);select.addEventListener("change",()=>{save(c.id,{status:select.value});status.textContent=statusText(c);status.dataset.status=currentStatus(c,local);if($("status").value)render()});statusLabel.append(select);
 const noteLabel=node("label","メモ"),note=node("textarea");note.value=local[c.id]?.note||"";note.addEventListener("input",()=>save(c.id,{note:note.value}));noteLabel.append(note);const axes=node("div",null,"rating-axes");axes.append(ratingControl(c,"edge"),ratingControl(c,"appeal"));details.append(axes,statusLabel,noteLabel);body.append(details);article.append(body);return article
}
function section(p){
 const el=node("section",null,"package");el.dataset.package=p.id;
 const head=node("div",null,"package-header"),left=node("div");left.append(node("p",p.id==="ungrouped"?"INDEPENDENT":"CAST PACKAGE","eyebrow"),node("h2",p.name));if(p.description)left.append(node("p",p.description,"package-description"));
 const right=node("div",null,"package-meta");right.append(node("span",p.groups.length+" キャラ / "+p.groups.reduce((n,g)=>n+g.variants.length,0)+" デザイン"));if(p.sheet)right.append(link("集合原画 ↗",p.sheet));head.append(left,right);el.append(head);
 const grid=node("div",null,"grid"+(compare?" compare":""));grid.replaceChildren(...galleryEntries(p.groups,compare,activeVersions).map(({c,group})=>card(c,group)));el.append(grid);return el
}
function collections(){
 const selected=$("package").value;
 $("collections").replaceChildren(...collectionStats(items,packages).map(p=>{const b=node("button",null,"collection");b.type="button";b.dataset.package=p.id;b.setAttribute("aria-pressed",String(p.id===selected));b.append(node("span",p.name),node("span",String(p.groups),"collection-count"));b.title=p.designs+" デザイン";b.addEventListener("click",()=>{$("package").value=p.id;render()});return b}))
}
function render(){
 const selected=filter(items,local,{query:$("search").value,kind:$("kind").value,status:$("status").value,packageId:$("package").value,rating:$("rating-filter").value});ratingCount();
 $("count").textContent=groupVariants(selected).length+" キャラ · "+selected.length+" デザイン";
 $("view-gallery").setAttribute("aria-pressed",String(!compare));$("view-compare").setAttribute("aria-pressed",String(compare));collections();
 $("cards").replaceChildren(...groupPackages(selected,packages).map(section));if(!selected.length)$("cards").append(node("p","該当するキャラクターがありません。","empty"))
}
for(const id of ["search","kind","status","package","rating-filter"])$(id).addEventListener(id==="search"?"input":"change",render);
$("reset").addEventListener("click",()=>{for(const id of ["search","kind","status","package","rating-filter"])$(id).value="";render()});
$("view-gallery").addEventListener("click",()=>{compare=false;render()});$("view-compare").addEventListener("click",()=>{compare=true;render()});
$("export").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,overrides:local},null,2)],{type:"application/json"}));const a=link("","");a.href=url;a.download="my-world-character-management.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("feedback").addEventListener("click",async()=>{const report=feedbackReport(items,local);const prompt="以下は私自身がMy Worldで採点したキャラクター評価です。My Portalの好み台帳に固有ID単位で点数と理由を明示評価として記録・読戻しし、次回のキャラクター制作に活かしてください。未入力は未評価であり、点数や評価理由を推測しないこと。個別作品への評価と画風全体の好みを区別し、既出デザインの模倣に収束させないこと。\\n"+JSON.stringify(report,null,2);try{await navigator.clipboard.writeText(prompt);notice("評価をコピーしました。ChatGPTに貼り付けて送信してください（まだ同期されていません）。")}catch{const url=URL.createObjectURL(new Blob([prompt],{type:"text/plain"}));const a=link("",url);a.download="my-world-feedback.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notice("評価ファイルを保存しました。ChatGPTに添付してください。")}}); 
async function get(path){const r=await fetch(path);if(!r.ok)throw new Error(path+" HTTP "+r.status);return r.json()}
try{const [catalog,scenes]=await Promise.all([get("./catalog.json"),get("../photo/scenes.json")]);packages=catalog.packages||[];items=combine(catalog,scenes);for(const p of collectionStats(items,packages).filter(p=>p.id)){const option=node("option",p.name);option.value=p.id;$("package").append(option)}render()}catch(e){$("count").textContent="読み込み失敗";notice("カタログを読み込めません: "+e.message)}
