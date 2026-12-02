/* Deterministic offline parsing: explicit quantities only. No generative AI or fabricated food matches. */
(function(root){
const rules=[
 {name:'Boiled egg',alias:/^(?:boiled\s+)?eggs?$/i,serving:'piece',basis:1,mac:[78,6.3,.6,5.3]},
 {name:'Cooked chicken breast',alias:/^(?:(?:cooked|grilled|boiled)\s+)?chicken breast(?:\s+cooked)?$/i,serving:'g',basis:100,mac:[165,31,0,3.6]},
 {name:'Cooked white rice',alias:/^(?:cooked\s+)?(?:white\s+)?rice$/i,serving:'g',basis:100,mac:[130,2.7,28,.3]},
 {name:'Plain roti',alias:/^(?:plain\s+)?(?:roti|rotis|chapati|chapatis)$/i,serving:'piece',basis:1,mac:[140,4.8,28,1.2]},
 {name:'Plain yogurt',alias:/^(?:plain\s+)?(?:yogurt|yoghurt|dahi)$/i,serving:'g',basis:100,mac:[61,3.5,4.7,3.3]},
 {name:'Whole milk',alias:/^(?:whole\s+)?milk$/i,serving:'ml',basis:100,mac:[61,3.2,4.8,3.3]},
 {name:'Banana',alias:/^bananas?$/i,serving:'piece',basis:1,mac:[105,1.3,27,.4]},
 {name:'Apple',alias:/^apples?$/i,serving:'piece',basis:1,mac:[95,.5,25,.3]},
 {name:'Dry oats',alias:/^(?:dry\s+)?oats$/i,serving:'g',basis:100,mac:[389,16.9,66.3,6.9]},
 {name:'Plain cooked lentils',alias:/^(?:plain\s+)?cooked lentils$/i,serving:'g',basis:100,mac:[116,9,20,.4]},
 {name:'Plain cooked chickpeas',alias:/^(?:plain\s+)?cooked chickpeas$/i,serving:'g',basis:100,mac:[164,8.9,27.4,2.6]},
 {name:'Cooked potato',alias:/^cooked potato(?:es)?$/i,serving:'g',basis:100,mac:[87,1.9,20,.1]},
 {name:'Cooking oil',alias:/^(?:cooking\s+)?oil$/i,serving:'g',basis:5,mac:[45,0,0,5]},
 {name:'White bread',alias:/^(?:white\s+)?bread$/i,serving:'slice',basis:1,mac:[75,2.5,14,1]},
 {name:'Peanut butter',alias:/^peanut butter$/i,serving:'g',basis:16,mac:[94,4,3,8]}
];
const names=['calories','protein','carbs','fat'],r=x=>Math.round(x*10)/10;
function parse(text){if(typeof text!=='string'||text.length>1600)return {items:[],unknown:['Enter a shorter description.']};let items=[],unknown=[];for(let part of text.trim().split(/\s*(?:[,;+\n]|\band\b)\s*/i).filter(Boolean)){let m=part.match(/^(\d+(?:\.\d+)?)\s*(?:(kg|grams?|g|milliliters?|ml|liters?|l|pieces?|slices?)\b\s*)?(.+)$/i);if(!m){unknown.push(part);continue}let qty=+m[1],u=(m[2]||'piece').toLowerCase(),name=m[3].trim();let f=rules.find(x=>x.alias.test(name));if(!f||qty<=0||qty>10000){unknown.push(part);continue}if(u==='kg'){u='g';qty*=1000}else if(u==='l'||u.startsWith('liter')){u='ml';qty*=1000}else if(u.startsWith('gram'))u='g';else if(u.startsWith('milliliter'))u='ml';else if(u.startsWith('piece'))u='piece';else if(u.startsWith('slice'))u='slice';if(u!==f.serving||qty>10000){unknown.push(part);continue}let assumption='Generic '+f.serving+' basis; no added oil, sauces or other ingredients unless explicitly listed.';if(f.name==='Plain roti')assumption='One medium roti, ~40 g flour, no oil.';if(f.name==='Boiled egg')assumption='One large egg, boiled.';if(f.name==='Cooked white rice'||f.name==='Cooked chicken breast')assumption='Assumes cooked weight and plain preparation; added oil not included.';items.push({name:f.name,quantity:qty,unit:u,estimatedGrams:u==='g'?qty:null,...Object.fromEntries(names.map((k,i)=>[k,r(f.mac[i]*qty/f.basis)])),confidence:'medium',assumption})}return {items,unknown}}
const api={parse};root.SculptFood=api;if(typeof module!=='undefined')module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
