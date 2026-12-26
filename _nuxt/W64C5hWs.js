function l(a,e){const i=new Set,t=a.map(({key:s,value:o})=>{const r=s.trim().replace(/^--/,"");if(!/^[a-zA-Z][\w-]*$/.test(r)||i.has(r))throw Error("Each token needs a unique name starting with a letter.");if(!o.trim())throw Error("Fill in the value for "+r+".");return i.add(r),[r,o.trim()]});if(e==="JSON")return JSON.stringify(Object.fromEntries(t),null,2);const n=t.map(([s,o])=>"  --"+s+": "+o+";").join(`
`);return(e==="CSS"?":root":"@theme")+` {
`+n+`
}`}function m(a,e){return Array.from({length:9},(i,t)=>{const n=a*e**(t-2);return{label:["xs","sm","base","lg","xl","2xl","3xl","4xl","5xl"][t],px:Number(n.toFixed(2)),rem:Number((n/16).toFixed(4))}})}export{m as a,l as t};
