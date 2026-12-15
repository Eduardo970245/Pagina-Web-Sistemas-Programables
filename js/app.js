// ===== CONFIGURACIÓN DE VIDEOS =====
// Cada video usa su archivo local (videos/N.mp4). Si quieres usar un enlace (por ejemplo YouTube),
// escríbelo en "enlace" y la ventana mostrará el reproductor del enlace en lugar del archivo.
const MEDIA = {
  videos: {
    1: { titulo: 'ADC lo básico y TIPOS de conversor analógico a digital', archivo: 'videos/1.mp4', enlace: '' },
    2: { titulo: '¿Qué es PWM y por qué es tan útil en Arduino?', archivo: 'videos/2.mp4', enlace: '' },
    3: { titulo: 'Temporizadores TON y TOF en PLC', archivo: 'videos/3.mp4', enlace: '' },
    4: { titulo: 'Tail-chaining: por qué dos interrupciones cuestan menos que dos', archivo: 'videos/4.mp4', enlace: '' },
    5: { titulo: '¿Qué son las INTERFACES HOMBRE - MÁQUINA?', archivo: 'videos/5.mp4', enlace: '' }
  }
};

// ===== Tema claro / oscuro (Bootstrap 5.3 data-bs-theme) =====
const tema = document.getElementById('tema');
tema.addEventListener('click', () => {
  const root = document.documentElement;
  const oscuro = root.dataset.bsTheme === 'dark';
  root.dataset.bsTheme = oscuro ? 'light' : 'dark';
  tema.textContent = oscuro ? 'Modo oscuro' : 'Modo claro';
});

// ===== Ampliar imágenes en una ventana modal =====
const modalImg = new bootstrap.Modal(document.getElementById('m-img'));
document.addEventListener('click', ev => {
  const im = ev.target.closest('img.zoom');
  if (!im) return;
  document.getElementById('img-big').src = im.src;
  document.getElementById('img-cap').textContent = im.dataset.cap || '';
  modalImg.show();
});

// ===== Filtro de la galería (por práctica o por parcial) =====
document.getElementById('filtros').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  document.querySelectorAll('#filtros button').forEach(x => { x.classList.toggle('btn-primary', x === b); x.classList.toggle('btn-outline-primary', x !== b); });
  const f = b.dataset.f;
  document.querySelectorAll('.gi').forEach(g => {
    const p = +g.dataset.p;
    const ver = f === 'all' || (f === 'par1' && p <= 10) || (f === 'par2' && p >= 11) || String(p) === f;
    g.classList.toggle('d-none', !ver);
  });
});

// ===== Simuladores: reproducen la lógica de cada programa de Arduino =====
const r = (id, min, max, val, lbl) => `<label class="form-label">${lbl}: <strong id="${id}-v">${val}</strong></label><input type="range" class="form-range" id="${id}" min="${min}" max="${max}" value="${val}">`;
const led = (c, on) => `<span class="led ${on ? c : ''}"></span>`;
const SIMS = {
  pot: {
    ui: u => r(u + 'a', 0, 1023, 512, 'Lectura analogRead(A0)') + '<div id="' + u + 'o"></div>',
    run: (u, g) => { const a = +g('a'); const p = Math.round(a * 100 / 1023); return `<div class="lcd">Potentiometro<br>LEVEL: ${p}%</div><p class="mt-2 mb-0">map(${a}, 0, 1023, 0, 100) = <strong>${p} %</strong></p>`; } },
  lm35: {
    ui: u => r(u + 'a', 0, 100, 25, 'Temperatura real (°C)') + '<div id="' + u + 'o"></div>',
    run: (u, g) => { const t = +g('a'); const v = t * 0.01; const adc = Math.round(v / 5 * 1023); const m = adc * (5 / 1023) * 100;
      return `<div class="lcd">Temperatura:<br>${m.toFixed(2)} C</div><p class="mt-2 mb-0">Vout = ${v.toFixed(2)} V → ADC = ${adc} → T = ${m.toFixed(2)} °C</p>`; } },
  dht: {
    ui: u => r(u + 'a', -10, 70, 25, 'Temperatura (°C)') + r(u + 'b', 0, 100, 50, 'Humedad (%)') + '<div id="' + u + 'o"></div>',
    run: (u, g) => { const t = +g('a'), h = +g('b'); const ok = t >= 0 && t <= 50 && h >= 20 && h <= 90;
      return ok ? `<div class="lcd">Temperatura: ${t}°C<br>Humedad: ${h} %</div>` : `<div class="lcd">Error DHT11<br>Revisar sensor</div><p class="small mb-0">Fuera del rango del DHT11 (0–50 °C, 20–90 %).</p>`; } },
  ldr: {
    ui: u => r(u + 'a', 0, 1023, 700, 'Lectura de luz (analogRead)') + '<div id="' + u + 'o"></div>',
    run: (u, g) => { const v = +g('a'); const on = v < 500; return `${led('on-red', on)} LED ${on ? 'ENCENDIDO' : 'APAGADO'}<p class="mt-2 mb-0">Valor de luz: ${v} (umbral 500) → ${v} ${on ? '<' : '≥'} 500</p>`; } },
  pir: {
    ui: u => `<button class="btn btn-outline-primary mb-3" id="${u}a" type="button" aria-pressed="false">Simular movimiento</button><div id="${u}o"></div>`,
    run: (u, g, s) => { const m = s.mov; return `${led('on-green', m)}Verde ${led('on-red', !m)}Rojo ${led('on-yellow', m)}Buzzer<p class="mt-2 mb-0">Sensor PIR: ${m ? 'HIGH (movimiento detectado)' : 'LOW (sin movimiento)'}</p>`; } },
  hcsr04: {
    ui: u => r(u + 'a', 116, 23200, 1000, 'Tiempo del eco (µs)') + '<div id="' + u + 'o"></div>',
    run: (u, g) => { const cm = +g('a') * 0.0343 / 2; const z = cm < 10 ? 'Menos de 10 cm: con poca luz abre la barrera (90°)' : (cm >= 15 && cm <= 30) ? 'Entre 15 y 30 cm: alerta (LED rojo y azul parpadeando)' : cm > 30 ? 'Más de 30 cm: reposo (solo LED rojo)' : 'Entre 10 y 15 cm: fuera de las pruebas A, B y C';
      return `<p class="mb-1">distancia = ${g('a')} × 0.0343 / 2 = <strong>${cm.toFixed(1)} cm</strong></p><p class="mb-0">${z}</p>`; } },
  servo: {
    ui: u => r(u + 'a', 0, 1023, 512, 'Lectura del potenciómetro (analogRead)') + '<div id="' + u + 'o"></div>',
    run: (u, g) => { const a = +g('a'); const ang = Math.round(a * 180 / 1023); const pwm = Math.round(a * 255 / 1023);
      return `<p class="mb-1">Servomotor: map(${a}, 0, 1023, 0, 180) = <strong>${ang}°</strong></p><div class="progress mb-1"><div class="progress-bar" style="width:${ang / 1.8}%"></div></div><p class="mb-0">Brillo del LED: map(${a}, 0, 1023, 0, 255) = <strong>${pwm}</strong></p>`; } }
};
document.querySelectorAll('.sim').forEach(box => {
  const id = box.dataset.sim, def = SIMS[id], u = 'sim-' + id, ui = box.querySelector('.sim-ui'), st = { mov: false };
  ui.innerHTML = def.ui(u);
  const g = k => document.getElementById(u + k).value;
  const draw = () => {
    ui.querySelectorAll('input[type=range]').forEach(i => { document.getElementById(i.id + '-v').textContent = i.value; });
    document.getElementById(u + 'o').innerHTML = def.run(u, g, st);
  };
  ui.querySelectorAll('input[type=range]').forEach(i => i.addEventListener('input', draw));
  const btn = document.getElementById(u + 'a');
  if (id === 'pir') btn.addEventListener('click', () => { st.mov = !st.mov; btn.setAttribute('aria-pressed', st.mov); btn.textContent = st.mov ? 'Detener movimiento' : 'Simular movimiento'; draw(); });
  draw();
});

// ===== Ventana modal de videos =====
const mVideo = document.getElementById('m-video');
const modalVideo = new bootstrap.Modal(mVideo);
function embed(url) {
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/);
  return m ? 'https://www.youtube.com/embed/' + m[1] : url;
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-video]'); if (!b) return;
  const v = MEDIA.videos[b.dataset.video];
  document.getElementById('video-titulo').textContent = 'Video ' + b.dataset.video + ': ' + v.titulo;
  document.getElementById('video-cuerpo').innerHTML = v.enlace
    ? `<div class="ratio ratio-16x9"><iframe src="${embed(v.enlace)}" title="${v.titulo}" allowfullscreen></iframe></div>`
    : `<video controls preload="metadata" class="w-100"><source src="${v.archivo}" type="video/mp4">Tu navegador no admite video.</video><p class="small text-body-secondary mt-2 mb-0">Si no se reproduce, guarda el archivo como <code>${v.archivo}</code> junto a index.html.</p>`;
  modalVideo.show();
});
mVideo.addEventListener('hidden.bs.modal', () => { document.getElementById('video-cuerpo').innerHTML = ''; }); // detiene la reproducción

// ===== Solo un audio a la vez =====
document.addEventListener('play', ev => {
  document.querySelectorAll('audio').forEach(a => { if (a !== ev.target) a.pause(); });
}, true);
