// Orthographic projection. Each chassis shares its footprint and connector position.
function hardware(id, variant = 0) {
  const gradient = (name, colors, vertical = false) =>
    `<linearGradient id="${id}-${name}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${colors.map((c,i) =>
      `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const paint = name => `url(#${id}-${name})`;
  const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');
  const panel = (x,y,w,h,fill,r=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const led = (x,y,w=3) => panel(x,y,w,2.4,'currentColor') +
    `<g opacity=".18">${panel(x-1.6,y-1.6,w+3.2,5.6,'currentColor',2)}</g>`;
  const diamond = (y, w, fill, stroke, opacity=1) =>
    `<path d="M${120-w} ${y}l${w} ${-w/2} ${w} ${w/2} -${w} ${w/2}z" fill="${fill}" stroke="${stroke}" stroke-linejoin="round" opacity="${opacity}"/>`;
  const vents = (count, height) => repeat(count, i =>
    panel(0.7+i*3,0.6,1.5,height,'#364354') + panel(i*3,0,1.5,height,'#060c16'));
  const tray = (y,h,i) => `
    <g transform="translate(44 ${y}) skewY(26.565)">
      ${panel(0,0,76,h,paint('front'),2)}
      ${panel(2,2,72,h-4,paint('edge'),1)}
      ${panel(3,3,70,h-6,'#101b28')}
      ${panel(5,5,39,h-10,paint('bay'))}
      ${panel(7,6,35,1,'#63798a')}
      ${panel(7,8,2,h-15,'#142234')}
      ${led(34,h-9,7)}
      <g transform="translate(47 6)">${vents(5,h-12)}</g>
      ${led(66,6)}${led(66,11)}
      ${panel(0,0,75,1,'#96acbc')}
    </g>
    <g transform="translate(120 ${y+38}) skewY(-26.565)">
      ${panel(0,0,76,h,paint('side'),2)}
      ${panel(1,1,74,1,'#4e6378')}
      <g transform="translate(27 4)">${vents(15,h-9)}</g>
      ${panel(5,4,2,h-9,'#0a111c')}
      ${i===0?led(11,5,8):''}
    </g>`;
  const storage = y => `
    <g transform="translate(44 ${y}) skewY(26.565)">
      ${panel(0,0,76,80,paint('front'),3)}
      ${panel(3,3,70,74,paint('edge'),2)}
      ${panel(4,4,68,71,'#111a27',2)}
      ${repeat(4, i=>`<g transform="translate(${7+i*14} 7)">
        ${panel(0,0,13,64,'#050a12')}${panel(1,0,11,62,paint('bay'))}
        ${panel(2,1,1,59,'#5e7285')}${panel(5,4,4,39,'#142130',2)}
        ${panel(3,48,7,10,'#0c1722')}${led(4,51,5)}
      </g>`)}
      ${led(65,9)}${led(65,14)}${led(65,19)}
      <circle cx="67" cy="65" r="3" stroke="currentColor" fill="#152331"/>
    </g>
    <g transform="translate(120 ${y+38}) skewY(-26.565)">
      ${panel(0,0,76,80,paint('side'),2)}
      ${panel(3,3,70,73,'#141f2e')}${panel(4,4,69,72,paint('side'))}
      <g transform="translate(25 36)">${vents(15,35)}</g>
      ${panel(7,7,1,65,'#536275')}
    </g>`;
  const top = [68,54,78][variant];
  const lid = `
    ${diamond(top+1,76,'#52657b','#71879a')}
    ${diamond(top,76,paint('top'),'#9bb2c5')}
    ${diamond(top,70,'none','#52667a',.6)}
    <g transform="matrix(1 .5 -1 .5 120 ${top-38})">
      ${repeat(7,i=>panel(13+i*3,7,1.3,9,'#354658'))}
      ${repeat(7,i=>panel(43+i*3,60,1.3,9,'#354658'))}
      <path d="M25 47V29l5-3 15 11v6L30 33v17zm26-18v18l-5 3-15-11v-6l15 10V26z" fill="#273c50"/>
      ${led(6,66,8)}
    </g>`;
  return `<svg class="machine" aria-hidden="true" viewBox="0 0 240 198">
    <defs>
      ${gradient('top',['#a1b5c7','#8196ab','#4a6078'],true)}
      ${gradient('front',['#506477','#314357','#526779'])}
      ${gradient('side',['#314354','#1d2b3f','#111c2c'])}
      ${gradient('edge',['#14202f','#8ba0b1'],true)}
      ${gradient('bay',['#586e83','#344458','#213144'],true)}
      <radialGradient id="${id}-glow"><stop stop-color="currentColor" stop-opacity=".45"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="120" cy="140" rx="120" ry="58" fill="${paint('glow')}"/>
    ${diamond(138,111,'none','currentColor',.23)}
    ${diamond(140,98,'#070d18','currentColor',.64)}
    ${diamond(136,98,'#102632','currentColor')}
    ${diamond(136,87,'#0b1421','currentColor',.48)}
    ${diamond(135,78,'#030712','#152336')}
    ${variant===1 ? storage(top) : repeat(variant===0 ? 3 : 2,i=>tray(top+i*(variant===0?23:29),variant===0?21:27,i))}
    ${lid}
  </svg>`;
}
