import{c as t,a as l,E as p,r as h,j as a,k as d}from"./index-B7MCzIXE.js";/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=t("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=t("Earth",[["path",{d:"M21.54 15H17a2 2 0 0 0-2 2v4.54",key:"1djwo0"}],["path",{d:"M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17",key:"1tzkfa"}],["path",{d:"M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05",key:"14pb5j"}],["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}]]);function u({inline:n=!1}){const{profile:o}=l(),e="/book/"+o.username,c=p(e),[r,s]=h.useState("Copy");async function i(){try{await navigator.clipboard.writeText(new URL(c,location.href).href),s("Copied")}catch{s("Copy failed")}setTimeout(()=>s("Copy"),2e3)}return a.jsxs("div",{className:"book-url panel"+(n?" inline":""),children:[a.jsx(k,{size:16}),a.jsxs("div",{children:[a.jsx("small",{children:"Your booking page"}),a.jsxs("span",{children:["creators.app",e]})]}),a.jsx("button",{className:"btn btn-sm",onClick:i,children:r}),a.jsx(d,{className:"btn btn-sm btn-dark",to:e,children:"Open"})]})}export{u as B,m as C};
