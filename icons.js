const paths={
today:'M3 19h18M1 22h22M5 15a7 7 0 0 1 14 0M12 2v3M3.3 6.5 5.5 9m15-2.5L18 9M1 15h1m20 0h1',
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2zM7 3v4m10-4v4M3 10h18M7 14h.1m4.9 0h.1m4.9 0h.1M7 18h.1m4.9 0h.1',
album:'M5 17H4q-2 0-2-2V5q0-2 2-2h12q2 0 2 2M8 7h12q2 0 2 2v10q0 2-2 2H8q-2 0-2-2V9q0-2 2-2Zm-2 11 4-4 3 3 4-5 5 5M12 11a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
camera:'M4 6.8h3l1.5-3h7l1.6 3H20q2 0 2 2v9.5q0 2-2 2H4q-2 0-2-2V8.8q0-2 2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
stats:'M4 20v-6a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v6ZM10.5 20V5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v15ZM17 20v-10a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v10Z',
more:'M3 5q0-2 2-2h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2ZM14 5q0-2 2-2h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2ZM3 16q0-2 2-2h3q2 0 2 2v3q0 2-2 2H5q-2 0-2-2ZM14 16q0-2 2-2h3q2 0 2 2v3q0 2-2 2h-3q-2 0-2-2Z',
moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M20 20l-1.6-1.6m0-12.8L20 4M4 20l1.6-1.6',
plus:'M4 12h16M12 4v16',minus:'M4 12h16',x:'M5 5l14 14m0-14L5 19',check:'m4 12 5 5L20 6',
download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
pen:'m4 16 12-12q1.6-1.6 3 0l1 1q1.6 1.4 0 3L8 20l-5 1ZM14 6l4 4M12 21h9',
spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
loc:'M20 10q0 5-8 12-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
heart:'M12 21S2 15 2 9a5.4 5.4 0 0 1 10-3A5.4 5.4 0 0 1 22 9c0 6-10 12-10 12Z',
play:'M6 4q0-2 2-1l13 8q1.5 1 0 2L8 21Q6 22 6 20Z',pause:'M7 4v16M17 4v16',
lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM7 10V7a5 5 0 1 1 10 0v3M12 14v3',
music:'M10 17V5l11-2v12M10 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0',
letter:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 7l10 7L22 7',
sparkle:'M12 2l3 6.5 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z',
trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
shuffle:'M3 5h3q2 0 4 4m4 6q2 4 4 4h3m-3-3 3 3-3 3M3 19h3q2 0 6-7t6-7h3m-3-3 3 3-3 3',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 5.5 5 5',list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',
film:'M3 3h18v18H3zM7 3v18M17 3v18M3 8h4m-4 8h4M3 12h18m-4-4h4m-4 8h4',
flame:'M13 2q1 7-4 10Q7 10 7 7c-8 9 0 15 5 15 9 0 12-11 1-20Z',user:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 21a9 6 0 0 1 18 0',
bell:'M3 18q3-3 3-9a6 6 0 0 1 12 0q0 6 3 9ZM10 21q2 2 4 0M12 2v1',sliders:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
refresh:'M20 11a8 8 0 1 0-2 7M20 4v7h-7'
};
function ic(n,s=20){return `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`}
const scribble=`<svg class="scribble" viewBox="0 0 80 80" fill="none" stroke="#f3742f" stroke-linecap="round"><path stroke-width="4" d="M37 18C58 12 65 43 50 53S16 52 21 34Q25 19 43 17M33 8l-1-6M49 10l4-7M63 20l8-5M67 36l10-1M66 51l7 4M54 62l4 9M37 66l-1 10M23 60l-6 9M12 49l-8 4M12 34 3 31M19 18l-7-7"/></svg>`;
const handheart='<svg viewBox="0 0 48 46" width="32" fill="none" stroke="#ef623c" stroke-width="3.3" stroke-linecap="round"><path d="M22 41C18 34-4 15 6 7Q16 0 22 23C29-11 66 8 21 40l-3 3"/></svg>';
const plane=`<svg aria-hidden="true" class="plane" viewBox="0 0 220 205" fill="none"><path d="M225 168Q153 215 102 168C78 146 99 126 116 143C139 166 53 187 42 150Q32 125 82 96" stroke="#6788a2" stroke-width="2" stroke-linecap="round" stroke-dasharray="6 7"/><g stroke-linejoin="round" stroke="#47647e" stroke-width="1.7"><path d="M25 51 185 9 112 125 93 86 66 98 62 70Z" fill="#fffdf5"/><path d="m62 70 123-61L82 81 66 98Z" fill="#a2c6de"/><path d="M66 98 82 81l11 5Z" fill="#648ead"/><path d="M82 81l30 44M82 81l61-45" stroke="#658199"/><path d="m99 105 13 20 13-21" fill="#fbf8eb" stroke="none"/><path d="m112 125-30-44L185 9Z" fill="#eff6f8"/><path d="m30 52 32 17L178 12" fill="#fffdf6" stroke="none"/></g></svg>`;
const moods=['Ужасно','Плохо','Нормально','Хорошо','Отлично'];
const colors=['#b5a1e4','#92c5ef','#ffce63','#9ccf94','#ff9273'];
function face(i){
 const eyes=['M18 25q6 0 11-6M43 19q4 5 11 6','M20 24l7-3m18 0 7 3','','M18 32q5-10 11 0m14 0q5-10 11 0','M18 31q4-11 11 0m14 0q6-11 11 0'][i];
 const lip=['M25 49q11-14 22 0','M28 47q8-7 16 0','M29 45h14','M25 42q11 14 22-1','M23 40q13 4 26-1Q36 66 23 40Z'][i];
 return `<svg viewBox="0 0 72 72" class="face" aria-hidden="true"><path fill="${colors[i]}" d="M34 2C52 0 70 15 70 34C71 56 56 69 36 70C17 71 1 57 2 37Q3 5 34 2Z"/><path fill="#fff" opacity=".29" d="M10 26Q15 7 35 6Q18 11 10 26Z"/><g fill="#382a29">${i<3?'<g class="blink"><ellipse cx="24" cy="31" rx="2.7" ry="4"/><ellipse cx="48" cy="31" rx="2.7" ry="4"/></g>':''}<g stroke="#382a29" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${eyes}"/><path d="${lip}" fill="${i===4?'#382a29':'none'}"/></g></g>${i===0?'<path d="M17 35Q8 48 17 47Q24 47 17 35" fill="#ebf6ff"/>':i>2?'<g fill="#f46248" opacity=".53"><ellipse cx="15" cy="39" rx="5" ry="3"/><ellipse cx="57" cy="39" rx="5" ry="3"/></g>':''}</svg>`
}
