/* Clean JAZB navigation: hover/focus desktop; first tap opens submenu on touch. */
(()=>{
 const items=[...document.querySelectorAll('.nav-item.has-menu')];
 const close=()=>{for(const item of items){item.classList.remove('is-open');const b=item.querySelector('.nav-toggle');if(b)b.setAttribute('aria-expanded','false')}};
 for(const item of items){
  const link=item.querySelector(':scope > a');
  link.setAttribute('aria-haspopup','true');
  link.addEventListener('click',event=>{
   const touch=window.matchMedia('(hover: none), (pointer: coarse)').matches;
   if(!touch)return;
   if(!item.classList.contains('is-open')){event.preventDefault();close();item.classList.add('is-open')}
  });
 }
 document.addEventListener('click',event=>{if(!event.target.closest('.nav-item.has-menu'))close()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape')close()});
})();
/* Phones: open wide diagrams centered on their content. */
(()=>{const c=()=>{for(const d of document.querySelectorAll('.diagram-scroll')){d.scrollLeft=(d.scrollWidth-d.clientWidth)/2}};window.addEventListener('load',c)})();


/* Hybrid concept: presentation preferences only, no network or account needed. */
(()=>{
const b=document.body;b.classList.add('hybrid');
const presets={blue:[211,205,100,0,100,0,222,60,6],fusion:[212,87,100,0,100,-23,245,30,5],institute:[211,34,56,-3,57,-8,217,28,9],lagoon:[196,141,67,-1,52,-7,215,38,8],copper:[210,24,65,1,67,-5,220,35,7],orchid:[225,310,70,5,52,-2,245,30,8],petrol:[185,28,55,-3,77,0,195,32,7],periwinkle:[232,43,65,6,75,-4,230,26,8],steel:[205,12,35,4,72,-2,215,16,8],sage:[155,45,32,-2,45,0,175,15,8],violet:[265,157,58,5,48,-4,255,30,8],original:[173,34,73,7,68,38,217,52,6],royal:[255,215,83,0,24,0,245,30,8],gold:[40,215,64,0,20,0,240,8,4],crimson:[350,40,83,0,42,0,320,22,6],emerald:[156,44,66,0,45,0,165,46,5],mono:[215,215,12,0,12,0,220,9,7]};
const names=['Electric Blue','Digital Jazz Fusion','Institute Blue & Bronze','Glacier & Jade','Midnight & Copper','Indigo & Orchid','Petrol & Apricot','Periwinkle & Amber','Steel & Vermilion','Sage & Champagne','Amethyst & Mint','Original Digital Jazz','Royal Platinum','Obsidian & Gold','Crimson Authority','Digital Emerald','Monochrome Titanium'];
const specs=[['Primary hue',0,360,'°'],['Secondary hue',0,360,'°'],['Primary saturation',0,100,'%'],['Primary brightness',-30,20,'%'],['Secondary saturation',0,100,'%'],['Secondary brightness',-30,20,'%'],['Background hue',0,360,'°'],['Background saturation',0,100,'%'],['Background lightness',2,25,'%']];
let mode='light',key='blue',values=presets.blue.slice();const storage='jazb-hybrid-concept-v1';
try{const v=JSON.parse(localStorage.getItem(storage)||'null');if(v&&['light','dark','system'].includes(v.mode)&&Array.isArray(v.values)&&v.values.length===9&&v.values.every((n,i)=>Number.isFinite(n)&&n>=specs[i][1]&&n<=specs[i][2])){mode=v.mode;key=Object.hasOwn(presets,v.key)?v.key:'custom';values=v.values}}catch{}
const media=matchMedia('(prefers-color-scheme:dark)');
const head=document.querySelector('.site-header');if(!head)return;
const tools=document.createElement('div');tools.className='hy-tools';tools.innerHTML='<button type="button" id="hy-mode">Dark</button><button type="button" id="hy-open" aria-expanded="false" aria-controls="hy-studio">◉ Color Studio</button>';head.append(tools);
const studio=document.createElement('aside');studio.className='hy-studio';studio.id='hy-studio';studio.hidden=true;studio.setAttribute('aria-label','Live Color Studio');studio.innerHTML='<h2>Live Color Studio</h2><p>Personalize the concept. Your preferences stay in this browser.</p><label for="hy-display">Appearance</label><select id="hy-display"><option value="light">Light</option><option value="dark">Dark</option><option value="system">System preference</option></select><label for="hy-preset">Palette</label><select id="hy-preset"></select><div id="hy-sliders"></div><div class="hy-swatch" id="hy-swatches"></div><div class="hy-studio-actions"><button type="button" id="hy-reset">Reset</button><button type="button" id="hy-copy">Copy colors</button><button type="button" id="hy-close">Close</button></div><p role="status" id="hy-status"></p>';b.append(studio);
const $=id=>document.getElementById(id),select=$('hy-preset');Object.keys(presets).forEach((k,i)=>select.add(new Option(names[i],k)));select.add(new Option('Custom','custom'));
specs.forEach((s,i)=>{const d=document.createElement('div');d.innerHTML='<label for="hy-r'+i+'">'+s[0]+' <output id="hy-v'+i+'"></output></label><input type="range" id="hy-r'+i+'" min="'+s[1]+'" max="'+s[2]+'" step="1" '+([0,1,6].includes(i)?'class="hy-hue"':'')+'>'; $('hy-sliders').append(d);$('hy-r'+i).addEventListener('input',e=>{values[i]=Number(e.target.value);key='custom';apply()})});
const hsl=(h,s,l)=>'hsl('+h+' '+s+'% '+Math.max(0,Math.min(100,l))+'%)';
function luminance(h,s,l){s/=100;l/=100;const a=s*Math.min(l,1-l);const f=n=>{const k=(n+h/30)%12;const c=l-a*Math.max(-1,Math.min(k-3,9-k,1));return c<=.04045?c/12.92:((c+.055)/1.055)**2.4};return .2126*f(0)+.7152*f(8)+.0722*f(4)}
function contrast(a,b){return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}
function accent(h,s,l,backgrounds,dark){l=Math.max(0,Math.min(100,l));while(backgrounds.some(x=>contrast(luminance(h,s,l),x)<4.5)&&l>0&&l<100)l+=dark?1:-1;return l}
function apply(){const dark=mode==='dark'||(mode==='system'&&media.matches);b.dataset.mode=dark?'dark':'light';const [a,g,as,al,gs,gl,h,s,l]=values;const base=dark?Math.min(l,18):Math.max(88,98-l),panel=dark?base+5:Math.min(100,base+7),nav=Math.min(l,18);const bgLum=luminance(h,s,base),panelLum=luminance(h,s*.85,panel);const ac=accent(a,as,(dark?66:30)+al,[bgLum,panelLum],dark),sc=accent(g,gs,(dark?73:29)+gl,[bgLum,panelLum],dark);const colors={'--hb':hsl(h,s,base),'--hp':hsl(h,s*.85,panel),'--hi':hsl(h,dark?25:45,dark?96:16),'--hm':hsl(h,23,dark?76:33),'--hl':hsl(h,s*.6,dark?base+17:base-15),'--ha':hsl(a,as,ac),'--hs':hsl(g,gs,sc),'--hnav':hsl(h,s,nav),'--hntext':'#edf5ff','--hnaccent':hsl(a,as,Math.max(65,66+al)),'--hbtn':contrast(luminance(a,as,ac),1)>=contrast(luminance(a,as,ac),0)?'#fff':'#000'};Object.entries(colors).forEach(([k,v])=>b.style.setProperty(k,v));$('hy-mode').textContent=dark?'☼ Light':'☾ Dark';$('hy-display').value=mode;select.value=key;specs.forEach((s,i)=>{$('hy-r'+i).value=values[i];$('hy-v'+i).textContent=values[i]+s[3]});$('hy-swatches').innerHTML=['--hb','--hp','--ha','--hs','--hi'].map(k=>'<span style="background:'+colors[k]+'" title="'+colors[k]+'"></span>').join('');try{localStorage.setItem(storage,JSON.stringify({mode,key,values}))}catch{}}
function open(show){studio.hidden=!show;$('hy-open').setAttribute('aria-expanded',String(show));if(show)select.focus();else $('hy-open').focus()}
$('hy-open').onclick=()=>open(studio.hidden);$('hy-close').onclick=()=>open(false);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!studio.hidden)open(false)});$('hy-mode').onclick=()=>{mode=b.dataset.mode==='dark'?'light':'dark';apply()};$('hy-display').onchange=e=>{mode=e.target.value;apply()};select.onchange=()=>{if(select.value==='custom')return;key=select.value;values=presets[key].slice();apply()};$('hy-reset').onclick=()=>{key='blue';values=presets.blue.slice();apply()};$('hy-copy').onclick=async()=>{const str=JSON.stringify({mode,key,values});try{await navigator.clipboard.writeText(str);$('hy-status').textContent='Palette copied.'}catch{prompt('Copy palette:',str)}};media.addEventListener('change',()=>{if(mode==='system')apply()});apply();
if(location.pathname.endsWith('/publications.html')||location.pathname.endsWith('/historical.html')){const groups=[...document.querySelectorAll('main .card,main .historical-item')];if(groups.length){const hero=document.querySelector('main .hero');const search=document.createElement('div');search.className='container';search.style.paddingTop='24px';search.innerHTML='<div class="hy-search"><label for="hy-search-input">Search publications on this page</label><input type="search" id="hy-search-input" placeholder="Title, version, topic or identifier"><span role="status" id="hy-search-status"></span></div>';hero.after(search);$('hy-search-input').addEventListener('input',e=>{const q=e.target.value.toLowerCase().trim();let count=0;groups.forEach(g=>{g.hidden=!g.textContent.toLowerCase().includes(q);if(!g.hidden)count++});$('hy-search-status').textContent=count+' matching entries'})}}
})();
