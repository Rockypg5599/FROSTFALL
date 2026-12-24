export const $ = (s, r=document) => r.querySelector(s);
export const $$ = (s, r=document) => [...r.querySelectorAll(s)];
export function el(tag, attrs={}, children=[]) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => { if (k==='class') e.className=v; else if (k==='text') e.textContent=v; else e.setAttribute(k,v); });
  children.forEach(c => e.appendChild(typeof c==='string'?document.createTextNode(c):c));
  return e;
}
export function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = el('div',{id:'toast',class:'toast'}); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(()=>t.classList.remove('show'),3000);
}
