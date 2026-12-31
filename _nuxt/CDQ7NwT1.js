import{_ as f}from"./oz8aAHNl.js";import{d as g,z as r,A as i,D as u,k as s,K as v,B as e,G as d,C as l,c5 as h,H as x,N as b,l as k,P as y,_ as V}from"./Cu3YzE0j.js";import{a as B}from"./C-H09MyR.js";import{u as H}from"./DcLjoNEX.js";import"./BJBL7gRG.js";import"./Bm9G6rv6.js";import"./YfrIx5Ng.js";import"./CE1G-McA.js";const A={class:"twin"},C={class:"stack"},N={class:"row apart"},D={tabindex:"0",class:"scroll stack"},I=g({__name:"HtmlAudit",setup(j){const o=H(`<main>
  <h1>Account</h1>
  <h3>Profile</h3>
  <img src="avatar.png">
  <input type="email">
  <button></button>
</main>`),n=k(()=>{try{return{issues:B(o.value)}}catch(c){return{error:y(c)}}});return(c,a)=>{const m=f,p=h;return r(),i("div",A,[u(m,{modelValue:s(o),"onUpdate:modelValue":a[0]||(a[0]=t=>v(o)?o.value=t:null),title:"HTML",accept:".html,.htm",problem:s(n).error},null,8,["modelValue","problem"]),e("div",C,[s(n).issues?(r(),i(d,{key:0},[e("div",N,[e("strong",null,l(s(n).issues.length)+" findings",1),u(p,{text:s(n).issues.map(t=>t.target+" · "+t.advice).join(`
`),label:"Copy report"},null,8,["text"])]),e("div",D,[(r(!0),i(d,null,x(s(n).issues,(t,_)=>(r(),i("div",{key:_,class:"finding"},[e("code",null,l(t.target),1),e("p",null,l(t.advice),1)]))),128))]),a[1]||(a[1]=e("p",{class:"note"}," Static checks cover text alternatives, controls, labels, heading order, frames, IDs and tab order. Verify contrast, focus and screen reader behavior on the rendered page. ",-1))],64)):b("",!0)])])}}}),G=Object.assign(V(I,[["__scopeId","data-v-cc7d9f03"]]),{__name:"HtmlAudit"});export{G as default};
