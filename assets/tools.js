/* All In One Calculator: tool logic. Each tool page has <div id="tool" data-tool="..."> and this file fills it. */
const $=(s,r=document)=>r.querySelector(s);
function h(tag,props,...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(props||{})){if(k==='class')e.className=v;else if(k==='html')e.innerHTML=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else if(v===true)e.setAttribute(k,'');else if(v!==false&&v!=null)e.setAttribute(k,v)}for(const c of kids.flat()){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c))}return e}
let _u=0;const uid=()=>'f'+(++_u);
const nf=(n,d=4)=>Number.isFinite(n)?n.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
const n2=n=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—';
const letter=p=>p>=90?'A':p>=80?'B':p>=70?'C':p>=60?'D':'F';
const ok=(...a)=>a.every(Number.isFinite);


/* ---------------- tool definitions ---------------- */
const F=(id,label,value,o={})=>({id,label,value,...o});
const lin=(name,sym,f)=>({name,sym,to:x=>x*f,from:x=>x/f});
const UNITS={
 length:[lin('Millimetre','mm',.001),lin('Centimetre','cm',.01),lin('Metre','m',1),lin('Kilometre','km',1000),lin('Inch','in',.0254),lin('Foot','ft',.3048),lin('Yard','yd',.9144),lin('Mile','mi',1609.344)],
 mass:[lin('Milligram','mg',1e-6),lin('Gram','g',.001),lin('Kilogram','kg',1),lin('Tonne','t',1000),lin('Ounce','oz',.028349523125),lin('Pound','lb',.45359237),lin('Stone','st',6.35029318)],
 temperature:[{name:'Celsius',sym:'°C',to:x=>x,from:x=>x},{name:'Fahrenheit',sym:'°F',to:x=>(x-32)*5/9,from:x=>x*9/5+32},{name:'Kelvin',sym:'K',to:x=>x-273.15,from:x=>x+273.15}],
 area:[lin('Square millimetre','mm²',1e-6),lin('Square centimetre','cm²',1e-4),lin('Square metre','m²',1),lin('Hectare','ha',1e4),lin('Square kilometre','km²',1e6),lin('Square inch','in²',6.4516e-4),lin('Square foot','ft²',.09290304),lin('Square yard','yd²',.83612736),lin('Acre','ac',4046.8564224),lin('Square mile','mi²',2589988.110336)],
 volume:[lin('Millilitre','mL',.001),lin('Litre','L',1),lin('Cubic metre','m³',1000),lin('Teaspoon (US)','tsp',.00492892159375),lin('Tablespoon (US)','tbsp',.01478676478125),lin('Fluid ounce (US)','fl oz',.0295735295625),lin('Cup (US)','cup',.2365882365),lin('Pint (US)','pt',.473176473),lin('Quart (US)','qt',.946352946),lin('Gallon (US)','gal',3.785411784)],
 speed:[lin('Metre/second','m/s',1),lin('Kilometre/hour','km/h',1/3.6),lin('Mile/hour','mph',.44704),lin('Knot','kn',1852/3600),lin('Foot/second','ft/s',.3048)],
 data:[lin('Bit','bit',.125),lin('Byte','B',1),lin('Kilobyte','KB',1e3),lin('Megabyte','MB',1e6),lin('Gigabyte','GB',1e9),lin('Terabyte','TB',1e12),lin('Kibibyte','KiB',1024),lin('Mebibyte','MiB',1048576),lin('Gibibyte','GiB',1073741824)],
 time:[lin('Millisecond','ms',.001),lin('Second','s',1),lin('Minute','min',60),lin('Hour','h',3600),lin('Day','d',86400),lin('Week','wk',604800),lin('Month (avg)','mo',2629746),lin('Year (avg)','yr',31556952)]
};
const conv=(id,name,desc,tile,defFrom,defTo,how)=>({id,cat:'conv',name,desc,tile,units:UNITS[id],defFrom,defTo,how});

const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const parseD=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN};
function span(a,b){/* a <= b, both UTC ms */const A=new Date(a),B=new Date(b);let y=B.getUTCFullYear()-A.getUTCFullYear(),m=B.getUTCMonth()-A.getUTCMonth(),d=B.getUTCDate()-A.getUTCDate();
  if(d<0){m--;d+=new Date(Date.UTC(B.getUTCFullYear(),B.getUTCMonth(),0)).getUTCDate()}if(m<0){y--;m+=12}return{y,m,d,days:Math.round((b-a)/864e5)}}
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
function basicTool(){
  const wrap=h('section',{class:'panel'});let cur='0',prev=null,op=null,fresh=true;
  const disp=h('div',{class:'kp-disp',role:'status','aria-live':'polite'},'0'),hist=h('div',{class:'kp-hist'},' ');
  const sym={'+':'+','-':'−','*':'×','/':'÷'};
  const calc=(a,b,o)=>o==='+'?a+b:o==='-'?a-b:o==='*'?a*b:o==='/'?(b===0?NaN:a/b):b;
  const fmt=x=>Number.isFinite(x)?String(Number(x.toPrecision(12))):'Error';
  const show=()=>{disp.textContent=cur.length>16&&!isNaN(+cur)?Number(cur).toExponential(8):cur;hist.textContent=prev!==null&&op?fmt(prev)+' '+sym[op]:' '};
  function press(k){
    if(cur==='Error'&&k!=='C'){return}
    if(/\d/.test(k)){if(fresh){cur=k;fresh=false}else cur=cur==='0'?k:cur+k}
    else if(k==='.'){if(fresh){cur='0.';fresh=false}else if(!cur.includes('.'))cur+='.'}
    else if(k==='C'){cur='0';prev=null;op=null;fresh=true}
    else if(k==='back'){if(!fresh){cur=cur.length>1?cur.slice(0,-1):'0';if(cur==='-')cur='0'}}
    else if(k==='neg'){if(cur!=='0')cur=cur[0]==='-'?cur.slice(1):'-'+cur}
    else if(k==='%'){cur=fmt(parseFloat(cur)/100);fresh=true}
    else if(k==='='){if(op!==null&&prev!==null){cur=fmt(calc(prev,parseFloat(cur),op));prev=null;op=null;fresh=true}}
    else{/* operator */if(op!==null&&prev!==null&&!fresh){cur=fmt(calc(prev,parseFloat(cur),op))}prev=parseFloat(cur);op=k;fresh=true;if(!Number.isFinite(prev)){cur='Error';prev=null;op=null}}
    show()}
  const keys=[['C','C','fn'],['neg','±','fn'],['%','%','fn'],['/','÷','op'],['7','7'],['8','8'],['9','9'],['*','×','op'],['4','4'],['5','5'],['6','6'],['-','−','op'],['1','1'],['2','2'],['3','3'],['+','+','op'],['0','0','zero'],['.','.'],['back','⌫','fn'],['=','=','eq']];
  const pad=h('div',{class:'kp'},keys.map(([k,l,c])=>h('button',{type:'button',class:'key '+(c||''),'aria-label':l,onclick(){press(k)}},l)));
  wrap.append(h('div',{class:'kp-wrap'},hist,disp,pad),h('p',{class:'note'},'You can also type with your keyboard: digits, + - * /, Enter, Backspace and Escape.'));
  wrap.addEventListener('keydown',e=>{const k=e.key;if(/^[0-9.]$/.test(k))press(k);else if('+-*/'.includes(k)&&k.length===1)press(k);else if(k==='Enter'||k==='='){e.preventDefault();press('=')}else if(k==='Backspace')press('back');else if(k==='Escape')press('C');else if(k==='%')press('%');else return;});
  wrap.tabIndex=0;show();return wrap}
const TOOLS=[
 {id:'grade',cat:'calc',name:'Grade',desc:'Score and letter grade for every possible mark.',tile:'A+',
  panels:[{fields:[F('e','Points earned',90,{ph:'e.g. 45'}),F('t','Points possible',100)],
   run:v=>{if(!ok(v.e,v.t))return null;if(v.t<=0||v.e<0)return{error:'Points possible must be above 0 and points earned cannot be negative.'};const p=v.e/v.t*100;return[{label:'Percentage',value:nf(p,2)+'%',big:1},{label:'Letter grade',value:letter(p)},{label:'Points missed',value:nf(Math.max(v.t-v.e,0),2)}]}}],
  after:gradeChart,
  how:'Divide the points you earned by the points possible and multiply by 100. The letter uses a common scale: 90+ is A, 80+ is B, 70+ is C, 60+ is D and anything lower is F. Your school may use a different scale, so check your syllabus.',formula:'percentage = earned ÷ possible × 100'},
 {id:'gpa',cat:'calc',name:'GPA',desc:'Average your course grades on a 4.0 scale.',tile:'4.0',custom:gpaTool,
  how:'Each letter grade has a point value (A = 4.0, B = 3.0 and so on). Multiply each course\'s points by its credit hours, add them up, then divide by the total credit hours.',formula:'GPA = Σ(grade points × credits) ÷ Σ credits'},
 {id:'percentage',cat:'calc',name:'Percentage',desc:'Percent of a value, and percent change.',tile:'%',
  panels:[
   {title:'What is X% of Y?',fields:[F('p','Percent',15,{suffix:'%'}),F('y','Of value',200)],run:v=>ok(v.p,v.y)?[{label:'Result',value:nf(v.p/100*v.y),big:1}]:null},
   {title:'X is what percent of Y?',fields:[F('x','X',30),F('y','Y',120)],run:v=>{if(!ok(v.x,v.y))return null;if(v.y===0)return{error:'Y cannot be 0.'};return[{label:'Result',value:nf(v.x/v.y*100)+'%',big:1}]}},
   {title:'Percent change from X to Y',fields:[F('a','From',80),F('b','To',100)],run:v=>{if(!ok(v.a,v.b))return null;if(v.a===0)return{error:'The starting value cannot be 0.'};const c=(v.b-v.a)/Math.abs(v.a)*100;return[{label:c>=0?'Increase':'Decrease',value:nf(Math.abs(c))+'%',big:1},{label:'Difference',value:nf(v.b-v.a)}]}}],
  how:'Percent of a value: multiply the value by the percent and divide by 100. Percent change compares the new value with the old one, relative to the old one.',formula:'change % = (new − old) ÷ |old| × 100'},
 {id:'tip',cat:'calc',name:'Tip',desc:'Tip, total and each person\'s share of the bill.',tile:'+%',
  panels:[{fields:[F('b','Bill amount',60),F('t','Tip',15,{suffix:'%'}),F('n','People',2,{min:1,step:1})],
   run:v=>{if(!ok(v.b,v.t,v.n))return null;if(v.n<1||v.b<0||v.t<0)return{error:'Use a bill and tip of 0 or more, and at least 1 person.'};const tip=v.b*v.t/100,tot=v.b+tip;return[{label:'Each person pays',value:n2(tot/v.n),big:1},{label:'Tip total',value:n2(tip)},{label:'Bill + tip',value:n2(tot)},{label:'Tip per person',value:n2(tip/v.n)}]}}],
  how:'The tip is the bill times the tip percent. Add it to the bill for the total, then divide by the number of people to split evenly.',formula:'total = bill × (1 + tip% ÷ 100)'},
 {id:'loan',cat:'calc',name:'Loan',desc:'Monthly payment, total interest and total paid.',tile:'Pmt',
  panels:[{fields:[F('a','Loan amount',250000),F('r','Annual interest rate',9,{suffix:'%'}),F('y','Term',5,{suffix:'years'})],
   run:v=>{if(!ok(v.a,v.r,v.y))return null;if(v.a<=0||v.y<=0||v.r<0)return{error:'Amount and term must be above 0, and the rate cannot be negative.'};const n=Math.round(v.y*12),i=v.r/1200;const m=i===0?v.a/n:v.a*i/(1-Math.pow(1+i,-n));const tot=m*n;return[{label:'Monthly payment',value:n2(m),big:1},{label:'Total interest',value:n2(tot-v.a)},{label:'Total paid',value:n2(tot)},{label:'Payments',value:String(n)}]}}],
  how:'This uses the standard fixed-rate formula with monthly payments. Fees, insurance and rate changes are not included, so your lender\'s figure may differ slightly.',formula:'M = P × i ÷ (1 − (1 + i)^−n)   (i = monthly rate, n = months)'},
 {id:'bmi',cat:'calc',name:'BMI',desc:'Body mass index from height and weight.',tile:'BMI',
  panels:[{fields:[F('u','Units','m',{type:'select',options:[['m','Metric (cm, kg)'],['i','Imperial (ft, in, lb)']]}),
    F('cm','Height (cm)',170,{showIf:v=>v.u==='m'}),F('kg','Weight (kg)',68,{showIf:v=>v.u==='m'}),
    F('ft','Height (ft)',5,{showIf:v=>v.u==='i'}),F('inch','Height (in)',7,{showIf:v=>v.u==='i'}),F('lb','Weight (lb)',150,{showIf:v=>v.u==='i'})],
   run:v=>{const m=v.u==='m';const hm=m?v.cm/100:(v.ft*12+v.inch)*.0254,kg=m?v.kg:v.lb*.45359237;if(!ok(hm,kg))return null;if(hm<=0||kg<=0)return{error:'Height and weight must be above 0.'};const b=kg/hm/hm;const cat=b<18.5?'Underweight':b<25?'Healthy range':b<30?'Overweight':'Obese';const lo=18.5*hm*hm,hi=24.9*hm*hm;const u=m?'kg':'lb',k=m?1:1/.45359237;return[{label:'Your BMI',value:nf(b,1),big:1},{label:'Category',value:cat},{label:'Healthy weight for your height',value:nf(lo*k,1)+' – '+nf(hi*k,1)+' '+u}]}}],
  how:'BMI is weight in kilograms divided by height in metres squared. It is a quick screening number and does not measure body fat, muscle or health. Talk to a doctor about your own health.',formula:'BMI = weight (kg) ÷ height (m)²'},
 {id:'discount',cat:'calc',name:'Discount',desc:'Sale price and how much you save.',tile:'−%',
  panels:[{fields:[F('p','Original price',1500),F('d','Discount',20,{suffix:'%'}),F('t','Tax (optional)',0,{suffix:'%'})],
   run:v=>{if(!ok(v.p,v.d,v.t))return null;if(v.p<0||v.d<0||v.d>100||v.t<0)return{error:'Price and tax cannot be negative, and the discount must be between 0 and 100.'};const after=v.p*(1-v.d/100);return[{label:'You pay',value:n2(after*(1+v.t/100)),big:1},{label:'You save',value:n2(v.p-after)},{label:'Price after discount',value:n2(after)},{label:'Tax',value:n2(after*v.t/100)}]}}],
  how:'The discount is taken off the original price first. Tax, if any, is added to the discounted price.',formula:'pay = price × (1 − discount%) × (1 + tax%)'},
 {id:'basic',cat:'calc',name:'Basic',desc:'A simple calculator with a keypad for everyday sums.',tile:'±',custom:basicTool,
  how:'Press the keys or type on your keyboard. The calculator works left to right: it finishes each pair of numbers when you press the next operator or the equals key. Dividing by zero shows Error.',formula:'a + b, a − b, a × b, a ÷ b, % (divide by 100), ± (flip sign)'},
 {id:'age',cat:'calc',name:'Age',desc:'Your exact age in years, months and days.',tile:'Age',
  panels:[{fields:[F('b','Date of birth','2000-01-15',{type:'date'}),F('o','Age on this date',todayStr(),{type:'date'})],
   run:v=>{const a=parseD(v.b),b=parseD(v.o);if(!ok(a,b))return null;if(a>b)return{error:'The date of birth must be before the second date.'};const s=span(a,b);const B=new Date(a),O=new Date(b);let nx=Date.UTC(O.getUTCFullYear(),B.getUTCMonth(),B.getUTCDate());if(nx<=b)nx=Date.UTC(O.getUTCFullYear()+1,B.getUTCMonth(),B.getUTCDate());
    return[{label:'Your age',value:plural(s.y,'year')+', '+plural(s.m,'month')+', '+plural(s.d,'day'),big:1},{label:'Total days lived',value:nf(s.days,0)},{label:'Total weeks',value:nf(Math.floor(s.days/7),0)},{label:'Days to next birthday',value:nf(Math.round((nx-b)/864e5),0)}]}}],
  how:'The calculator counts whole years first, then the leftover months, then the leftover days, between the two dates. Change the second date to see your age at any point in the past or future.',formula:'age = (date − birth date) in years, months and days'},
 {id:'date',cat:'calc',name:'Date difference',desc:'Days, weeks and months between two dates.',tile:'Δd',
  panels:[{fields:[F('a','From date',todayStr(),{type:'date'}),F('b','To date','2027-01-01',{type:'date'})],
   run:v=>{let a=parseD(v.a),b=parseD(v.b);if(!ok(a,b))return null;const rev=a>b;if(rev)[a,b]=[b,a];const s=span(a,b);return[{label:'Difference',value:plural(s.y,'year')+', '+plural(s.m,'month')+', '+plural(s.d,'day'),big:1},{label:'Total days',value:nf(s.days,0)},{label:'Total weeks',value:nf(s.days/7,2)},{label:'Order',value:rev?'To date is earlier':'To date is later'}]}}],
  how:'The tool counts the calendar days from the first date up to the second, then also breaks the gap into years, months and days. It does not count the first day twice.',formula:'days = (to date − from date) ÷ 86,400,000 ms'},
 {id:'interest',cat:'calc',name:'Interest',desc:'Simple or compound interest on savings or a loan.',tile:'%/yr',
  panels:[{fields:[F('p','Principal',100000),F('r','Annual rate',10,{suffix:'%'}),F('y','Time',3,{suffix:'years'}),F('k','Type','c',{type:'select',options:[['s','Simple interest'],['c','Compound, monthly']]})],
   run:v=>{if(!ok(v.p,v.r,v.y))return null;if(v.p<0||v.r<0||v.y<0)return{error:'Principal, rate and time cannot be negative.'};const tot=v.k==='s'?v.p*(1+v.r/100*v.y):v.p*Math.pow(1+v.r/1200,12*v.y);return[{label:'Final amount',value:n2(tot),big:1},{label:'Interest earned',value:n2(tot-v.p)},{label:'Principal',value:n2(v.p)}]}}],
  how:'Simple interest is charged only on the original amount. Compound interest is charged on the original amount plus the interest already added, which is why it grows faster over long periods. This tool compounds monthly.',formula:'simple: A = P × (1 + r × t)    compound: A = P × (1 + r ÷ 12)^(12t)'},
 {id:'average',cat:'calc',name:'Average',desc:'Mean, median, minimum, maximum and sum of a list.',tile:'x̄',
  panels:[{fields:[F('l','Numbers (separate with commas or spaces)','12, 15, 18, 20, 20, 25',{type:'text',ph:'e.g. 4, 8, 15, 16, 23, 42'})],
   run:v=>{const parts=(v.l||'').split(/[\s,;]+/).filter(Boolean);if(!parts.length)return null;const xs=parts.map(Number);if(xs.some(x=>!Number.isFinite(x)))return{error:'Use numbers only, separated by commas or spaces.'};const s=[...xs].sort((a,b)=>a-b),n=s.length,sum=s.reduce((a,b)=>a+b,0),med=n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;
    const cnt={};xs.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mx=Math.max(...Object.values(cnt));const mode=mx>1?Object.keys(cnt).filter(k=>cnt[k]===mx).map(Number).join(', '):'None';
    return[{label:'Mean (average)',value:nf(sum/n,6),big:1},{label:'Median',value:nf(med,6)},{label:'Mode',value:mode},{label:'Minimum',value:nf(s[0],6)},{label:'Maximum',value:nf(s[n-1],6)},{label:'Sum',value:nf(sum,6)},{label:'Count',value:String(n)}]}}],
  how:'The mean adds all the numbers and divides by how many there are. The median is the middle value once the numbers are sorted (or the average of the two middle ones). The mode is the value that appears most often.',formula:'mean = sum ÷ count'},
 {id:'fuel',cat:'calc',name:'Fuel cost',desc:'Fuel needed and trip cost from distance and efficiency.',tile:'L',
  panels:[{fields:[F('d','Trip distance',300,{suffix:'km'}),F('e','Fuel efficiency',12,{suffix:'km per litre'}),F('p','Fuel price per litre',280)],
   run:v=>{if(!ok(v.d,v.e,v.p))return null;if(v.d<0||v.e<=0||v.p<0)return{error:'Distance and price cannot be negative, and efficiency must be above 0.'};const l=v.d/v.e;return[{label:'Trip cost',value:n2(l*v.p),big:1},{label:'Fuel needed',value:nf(l,2)+' L'},{label:'Cost per km',value:n2(v.p/v.e)},{label:'Litres per 100 km',value:nf(100/v.e,2)}]}}],
  how:'Divide the distance by how far your vehicle goes on one litre to get the litres needed, then multiply by the price per litre. Real consumption changes with speed, load and traffic.',formula:'cost = (distance ÷ km per litre) × price per litre'},
 conv('length','Length','Metres, feet, inches, miles and more.','m','Kilometre','Mile','Every length is converted to metres first, then to the unit you pick. For example 1 mile is exactly 1,609.344 metres.'),
 conv('mass','Mass','Kilograms, pounds, ounces, stones and more.','kg','Kilogram','Pound','Every weight is converted to kilograms first. One pound is defined as exactly 0.45359237 kg.'),
 conv('temperature','Temperature','Celsius, Fahrenheit and Kelvin.','°','Celsius','Fahrenheit','Temperature scales have different zero points, so the conversion uses a formula and not a single multiplier: °F = °C × 9/5 + 32 and K = °C + 273.15.'),
 conv('area','Area','Square feet, acres, hectares and more.','m²','Square metre','Square foot','Every area is converted to square metres first. One acre is 4,046.86 m² and one hectare is 10,000 m².'),
 conv('volume','Volume','Litres, gallons, cups, millilitres and more.','L','Litre','Gallon (US)','Every volume is converted to litres first. Gallons, quarts, pints and cups here are US measures, which differ from UK imperial ones.'),
 conv('speed','Speed','km/h, mph, knots, m/s.','v','Kilometre/hour','Mile/hour','Every speed is converted to metres per second first. One knot is one nautical mile (1,852 m) per hour.'),
 conv('data','Data','Bytes, KB, MB, GB, TB and the binary units.','GB','Gigabyte','Megabyte','KB, MB and GB are decimal (1,000 based), as used by storage makers. KiB, MiB and GiB are binary (1,024 based), as used by many operating systems.'),
 conv('time','Time','Seconds, minutes, hours, days, years.','s','Hour','Minute','Months and years use their average length (30.44 days and 365.24 days), so results for them are approximate.')
];
const TOOL=Object.fromEntries(TOOLS.map(t=>[t.id,t]));

/* ---------------- panel + converter renderers ---------------- */
function panelEl(p){
  const wrap=h('section',{class:'panel'}),fields=h('div',{class:'fields'}),out=h('div',{class:'results',role:'status','aria-live':'polite'}),els={};
  if(p.title)wrap.append(h('h2',{},p.title));
  p.fields.forEach(f=>{
    const id=uid();let el;
    if(f.type==='select')el=h('select',{id},f.options.map(([v,l])=>h('option',{value:v,selected:v===f.value},l)));
    else if(f.type==='date'||f.type==='text')el=h('input',{id,type:f.type,value:f.value,placeholder:f.ph||'',autocomplete:'off'});
    else el=h('input',{id,type:'number',inputmode:'decimal',step:f.step||'any',min:f.min,value:f.value,placeholder:f.ph||''});
    const box=h('div',{class:'field'},h('label',{for:id},f.label+(f.suffix?' ('+f.suffix+')':'')),el);
    els[f.id]={el,box,f};fields.append(box);el.addEventListener('input',update);el.addEventListener('change',update)});
  function update(){
    const v={};for(const k in els){const{el,f}=els[k];v[k]=(f.type==='select'||f.type==='date'||f.type==='text')?el.value:parseFloat(el.value)}
    for(const k in els){const f=els[k].f;els[k].box.hidden=f.showIf?!f.showIf(v):false}
    const r=p.run(v);out.replaceChildren();
    if(!r)out.append(h('p',{class:'hint'},'Enter your numbers to see the result.'));
    else if(r.error)out.append(h('p',{class:'err'},r.error));
    else r.forEach(x=>out.append(h('div',{class:'res'+(x.big?' big':'')},h('span',{},x.label),h('strong',{},x.value))))}
  wrap.append(fields,out);update();return wrap}

function converterEl(t){
  const U=t.units,wrap=h('section',{class:'panel'}),out=h('div',{class:'results'});
  const iv=uid(),ifr=uid(),ito=uid();
  const val=h('input',{id:iv,type:'number',inputmode:'decimal',step:'any',value:1});
  const opts=sel=>U.map((u,i)=>h('option',{value:i,selected:u.name===sel},`${u.name} (${u.sym})`));
  const from=h('select',{id:ifr},opts(t.defFrom)),to=h('select',{id:ito},opts(t.defTo));
  const swap=h('button',{class:'icon-btn',type:'button','aria-label':'Swap units',onclick(){const a=from.value;from.value=to.value;to.value=a;update()}},'⇄ Swap');
  const head=h('div',{class:'res big'},h('span',{},'Result'),h('strong',{}));
  const all=h('div',{class:'results'});
  wrap.append(h('div',{class:'fields'},h('div',{class:'field'},h('label',{for:iv},'Value'),val),h('div',{class:'field'},h('label',{for:ifr},'From'),from),h('div',{class:'field'},h('label',{for:ito},'To'),to)),h('div',{},swap),h('div',{class:'results'},head),h('h3',{},'All '+t.name.toLowerCase()+' units'),all);
  function update(){
    const x=parseFloat(val.value),a=U[+from.value],b=U[+to.value];
    if(!Number.isFinite(x)){head.lastChild.textContent='—';all.replaceChildren(h('p',{class:'hint'},'Enter a value to convert.'));return}
    const base=a.to(x);head.lastChild.textContent=`${nf(x)} ${a.sym} = ${nf(b.from(base),8)} ${b.sym}`;
    all.replaceChildren(...U.map(u=>h('div',{class:'res'},h('span',{},u.name+' ('+u.sym+')'),h('strong',{},nf(u.from(base),8)))))}
  [val,from,to].forEach(e=>{e.addEventListener('input',update);e.addEventListener('change',update)});update();return wrap}

/* ---------------- custom tools ---------------- */
function gradeChart(){
  const wrap=h('section',{class:'panel'}),idn=uid(),idd=uid();
  const n=h('input',{id:idn,type:'number',min:1,max:200,step:1,value:20}),dec=h('input',{id:idd,type:'checkbox'});
  const body=h('tbody');
  wrap.append(h('h2',{},'Quick chart'),h('p',{class:'hint'},'Pick the number of questions to see the grade for every possible score.'),
    h('div',{class:'fields'},h('div',{class:'field'},h('label',{for:idn},'Number of questions'),n),h('div',{class:'field'},h('label',{for:idd},'Decimals'),h('label',{class:'check',for:idd,style:'text-transform:none;letter-spacing:0;font-family:var(--body);font-size:.9rem'},dec,'Show decimals'))),
    h('div',{class:'tablewrap'},h('table',{},h('thead',{},h('tr',{},h('th',{},'Correct'),h('th',{},'Percentage'),h('th',{},'Grade'))),body)));
  function draw(){const q=Math.min(200,Math.max(1,Math.floor(+n.value)||0));body.replaceChildren();if(!(+n.value>=1))return;
    for(let c=q;c>=0;c--){const p=c/q*100;body.append(h('tr',{class:'g'+letter(p)},h('td',{},c+' / '+q),h('td',{},(dec.checked?p.toFixed(2):Math.round(p))+'%'),h('td',{},letter(p))))}}
  n.addEventListener('input',draw);dec.addEventListener('change',draw);draw();return wrap}

function gpaTool(){
  const G=[['A',4],['A-',3.7],['B+',3.3],['B',3],['B-',2.7],['C+',2.3],['C',2],['C-',1.7],['D+',1.3],['D',1],['F',0]];
  const wrap=h('section',{class:'panel'}),rows=h('div',{style:'display:grid;gap:12px'}),out=h('div',{class:'results',role:'status','aria-live':'polite'});
  function addRow(name,cr,g){
    const a=uid(),b=uid(),c=uid();
    const nm=h('input',{id:a,type:'text',value:name,placeholder:'Course name'}),
      cu=h('input',{id:b,type:'number',min:0,step:'any',value:cr}),
      gr=h('select',{id:c},G.map(([l])=>h('option',{value:l,selected:l===g},l)));
    const row=h('div',{class:'gpa-row'},h('div',{class:'field'},h('label',{for:a},'Course'),nm),h('div',{class:'field'},h('label',{for:b},'Credits'),cu),h('div',{class:'field'},h('label',{for:c},'Grade'),gr),
      h('button',{class:'icon-btn',type:'button','aria-label':'Remove course',onclick(){row.remove();calc()}},'✕'));
    row._g=()=>({cr:parseFloat(cu.value),pts:Object.fromEntries(G)[gr.value]});
    [nm,cu,gr].forEach(e=>{e.addEventListener('input',calc);e.addEventListener('change',calc)});rows.append(row)}
  function calc(){let tc=0,tp=0;[...rows.children].forEach(r=>{const x=r._g();if(Number.isFinite(x.cr)&&x.cr>0){tc+=x.cr;tp+=x.cr*x.pts}});
    out.replaceChildren();if(!tc){out.append(h('p',{class:'hint'},'Add at least one course with credits above 0.'));return}
    out.append(h('div',{class:'res big'},h('span',{},'Your GPA'),h('strong',{},(tp/tc).toFixed(2))),h('div',{class:'res'},h('span',{},'Total credits'),h('strong',{},nf(tc,2))),h('div',{class:'res'},h('span',{},'Grade points'),h('strong',{},nf(tp,2))))}
  [['Calculus I',4,'A-'],['English Composition',3,'B+'],['Physics',4,'B'],['Intro to Programming',3,'A']].forEach(r=>addRow(...r));
  wrap.append(h('p',{class:'note'},'The four courses below are examples. Change them to your own.'),rows,h('div',{},h('button',{class:'btn ghost small',type:'button',onclick(){addRow('',3,'B');calc()}},'+ Add course')),out);
  calc();return wrap}


/* ---------------- mount ---------------- */
if(typeof module!=='undefined'&&module.exports){module.exports={TOOLS}}
else document.addEventListener('DOMContentLoaded',()=>{
  const m=document.getElementById('tool');if(!m)return;const t=TOOL[m.dataset.tool];if(!t)return;
  m.replaceChildren();
  if(t.custom)m.append(t.custom());else if(t.units)m.append(converterEl(t));else t.panels.forEach(p=>m.append(panelEl(p)));
  if(t.after)m.append(t.after());
});
