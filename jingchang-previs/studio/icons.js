const paths={
 film:'M3 4h18v16H3z M3 9h18 M8 4l3 5m4-5 3 5M3 4l3 5',
 down:'m6 9 6 6 6-6',left:'m15 6-6 6 6 6', right:'m9 6 6 6-6 6',plus:'M12 5v14M5 12h14',x:'m6 6 12 12M6 18 18 6',
 undo:'M3.5 10H14a6 6 0 0 1 6 6v2M8 5.5l-4.5 4.5L8 14.5',redo:'M20.5 10H10a6 6 0 0 0-6 6v2M16 5.5l4.5 4.5-4.5 4.5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2c-2 1-2 1-2 3m0 3h.01',
 script:'M5 21h14V8l-5-5H5zM14 3v6h5M8 13h7M8 17h5',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 camera:'M3 5.5h12v13H3zM15 10l6-4v12l-6-4Z',plan:'M3 3h18v18H3zM3 14h6m4 0h8M14 3v5m0 3v3',
 aspect:'M3 5h18v14H3zM6 9v-1h2m10 7v1h-2',grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18m6-18v18',
 cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5M12 12v10',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4.5 21v-2a6 6 0 0 1 6-5h3a6 6 0 0 1 6 5v2Z',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',settings:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 hide:'m3 3 18 18M5 7l-3 5q7 10 15 5m-8-12q8-2 13 7l-2 3M9 10a3 3 0 0 0 4 5',
 check:'m4 12 5 5L20 6',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1',
 focus:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 sofa:'M5 10V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 17v-5a2 2 0 1 1 4 0v2h10v-2a2 2 0 1 1 4 0v5q0 2-2 2H5q-2 0-2-2M6 19v2m12-2v2',
 plant:'M12 15V8q1-6 9-5-1 8-9 7Q11 4 3 5q0 8 9 8M7 15h10l-1 6H8Z', lamp:'M5 12h14l-3-9H8Zm7 0v9m-4 0h8m0-9v3',
 table:'M3 8h18v4H3zM6 12v7m12-7v7',rug:'M2 7h20v10H2ZM5 4v3m4-3v3m6-3v3m4-3v3M5 17v3m4-3v3m6-3v3m4-3v3',
 pencil:'m4 15-1 6 6-1L21 8l-5-5ZM13 6l5 5',
 save:'M4 3h13l4 4v14H4ZM8 3v7h8V3M8 21v-7h9v7',
 folder:'M3 19V5h7l2 3h9v11H3Z',
 rotate:'M3 10a9 9 0 1 1 1 6M3 4v6h6'
};
function icon(n,size=17){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[n]||paths.cube)+'"/></svg>'}
const objectIcon=k=>({actor:'person',armchair:'sofa',chair:'sofa',plant:'plant',tree:'plant',streetLamp:'lamp',floorLamp:'lamp',coffeeTable:'table',cafeTable:'table',desk:'table'}[k]||k);
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
