const paths = {
  plug:'M8 3v5m8-5v5M5 8h14v3a7 7 0 0 1-14 0zM12 18v4',
  lock:'M6 10V8a6 6 0 0 1 12 0v2M4 10h16v11H4zM12 14v3',
  upload:'M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5',
  file:'M14 2H5v20h14V7zM14 2v5h5M10 12l-2 2 2 2m4-4 2 2-2 2',
  wifi:'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8 16a6 6 0 0 1 8 0M12 20v.2',
  camera:'M3 5h12v14H3zM15 10l6-3v10l-6-3',
  power:'M3 7h17v11H3zM22 11v3M12 9l-3 4h4l-2 3',
  home:'M2 12l10-9 10 9M5 10v11h14V10M12 21v-8m-3 3 3 2 3-2',
  container:'M3 9h5v5H3zM8 9h5v5H8zM13 9h5v5h-5zM8 4h5v5H8zM2 17h20l-4 4H6z',
  radar:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l8-8',

  overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  box:'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  flask:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  exit:'M10 4H4v16h6M9 12h13m-5-5 5 5-5 5',
  plus:'M12 5v14M5 12h14', close:'M6 6l12 12M6 18 18 6',
  pulse:'M2 12h5l3-9 4 18 3-9h5', arrow:'M4 12h16m-6-6 6 6-6 6',
  expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  shrink:'M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5',
  network:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  shield:'M12 2q4 3 8 3v6q0 7-8 11-8-4-8-11V5q4 0 8-3M9 12l2 2 4-5',
  folder:'M3 6q0-2 2-2h5l3 3h6q2 0 2 2v9q0 2-2 2H5q-2 0-2-2zM3 10h18',
  database:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
  cloud:'M6 18a4.5 4.5 0 0 1 0-9 6.5 6.5 0 0 1 12.5 1.5A4 4 0 0 1 18 18M12 21V12m-3 3 3-3 3 3',
  play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4z',
  image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M3 17l6-6 4 4 3-3 5 5M16 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  music:'M9 17V5l11-2v12M9 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  right:'M9 6l6 6-6 6', left:'M15 6l-6 6 6 6',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  server:'M4 3h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1V4q0-1 1-1M4 14h16q1 0 1 1v5q0 1-1 1H4q-1 0-1-1v-5q0-1 1-1M7 6.5h1M7 17.5h1',
  bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',
  search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0M16 16l5 5',
  pen:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
  alert:'M12 3 2 20h20zM12 9v4m0 3v.2',
  info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
  check:'M4 12l5 5L20 6',
};
const icon = (name,size=18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const esc = s => String(s).replace(/[&<>"']/g, c=>'&#'+c.charCodeAt(0)+';');
const symbol = r => {
  const name = r.icon || (r.kind==='Host'?'server':'box');
  return `<span class="symbol ${name}">${icon(name)}</span>`;
};

Object.assign(paths,{
 menu:'M3 6h12m4 0h2M3 18h3m4 0h11M3 12h6m4 0h8M15 4v4M10 10v4M7 16v4',
 down:'M6 9l6 6 6-6',
 download:'M4 16v5h16v-5M12 3v12m-5-5 5 5 5-5',
 trash:'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7',
 refresh:'M4 4v6h6M20 20v-6h-6M4 10A8.3 8.3 0 0 1 19 7M20 14A8.3 8.3 0 0 1 5 17',
 phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 18h2',
 bell:'M5 10a7 7 0 0 1 14 0v5l2 2H3l2-2zM10 20q2 3 4 0',
 more:'M5 12h.2M12 12h.2M19 12h.2'
});
