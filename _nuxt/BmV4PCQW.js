import{c2 as p,i as u,l as r,P as m}from"./Cu3YzE0j.js";import{u as l}from"./DcLjoNEX.js";const x=`{
  "project": "Devkit",
  "tools": [
    { "name": "Resize", "active": true },
    { "name": "Crop", "active": false }
  ]
}`;function o(t){try{return{value:JSON.parse(t)}}catch(e){return{problem:t.trim()?m(e):"Enter JSON."}}}function J(t){const e=l(t),n=r(()=>o(e.value));return{input:e,left:n}}function g(t,e){const n=u(t),a=u(e),c=r(()=>o(n.value)),i=r(()=>o(a.value));return p(async s=>{n.value=await s[0].text(),s[1]&&(a.value=await s[1].text())}),{input:n,other:a,left:c,right:i}}export{g as a,x as s,J as u};
