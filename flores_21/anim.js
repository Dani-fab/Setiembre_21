// === Sincronizar las letras con la canción (sin controles visibles) ===

// Referencias al audio y al contenedor de letras (mantén tu <audio> y #lyrics en el HTML)
var audio = document.querySelector("audio");
var lyrics = document.querySelector("#lyrics");

// Mantengo tu arreglo original de tiempos y texto (no modifiqué tus tiempos)
var lyricsData = [
  { text: "Él la estaba esperando", time: 17 },
  { text: "Con una flor amarilla", time: 20 },
  { text: "Ella lo estaba soñando", time: 24.5 },
  { text: "Con la luz en su pupila", time: 27.5 },
  { text: "Y el amarillo del sol", time: 33 },
  { text: "Iluminaba la esquina", time: 35.5 },
  { text: "Lo sentía tan cercano", time: 41.5 },
  { text: "Lo sentía desde niña", time: 43.9 },
  { text: "Ella sabía que él sabía", time: 47.5 },
  { text: "Que algún día pasaría", time: 50 },
  { text: "Que vendría a buscarla", time: 52 },
  { text: "Con sus flores amarillas", time: 54.3 },
  { text: "No te apures no detengas", time: 60 },
  { text: "El instante del encuentro", time: 62 },
  { text: "Está dicho que es un hecho", time: 64 },
  { text: "No la pierdas no hay derecho", time: 66 },
  { text: "No te olvides", time: 68 },
  { text: "Que la vida", time: 70 },
  { text: "Casi nunca está dormida", time: 72},
  {text: "En ese bar tan desierto", time: 94 },
  { text: "Los esperaba el encuentro", time: 96.5 },
  { text: "Ella llegó en limosina", time: 102 },
  { text: "Amarilla por supuesto", time: 104.3 },
  { text: "Él se acercó de repente", time: 110 },
  { text: "Y la miró tan de frente", time: 112.5 },
  { text: "Toda una vida soñada", time: 117.9 },
  { text: "Y no pudo decir nada", time: 120 },
  { text: "Ella sabía que él sabía", time: 124 },
  { text: "Que algún día pasaría", time: 127 },
  { text: "Que vendría a buscarla", time: 129 },
  { text: "Con sus flores amarillas", time: 131 },
  { text: "No te apures no detengas", time: 136.5 },
  { text: "El instante del encuentro", time: 138.5 },
  { text: "Está dicho que es un hecho", time: 140.5 },
  { text: "No la pierdas no hay derecho", time: 142.5 },
  { text: "No te olvides", time: 144.5 },
  { text: "Que la vida", time: 146.5 },
  { text: "Casi nunca está dormida", time: 148.5},
  { text: "Flores amarillas", time: 160 },
  { text: "Ella sabía que él sabía", time: 168.8 },
  { text: "Que algún día pasaría", time: 171.8 },
  { text: "Que vendría a buscarla", time: 173.8 },
  { text: "Con sus flores amarillas", time: 175.8 },
  { text: "No te apures no detengas", time: 181.3 },
  { text: "El instante del encuentro", time: 183.3 },
  { text: "Está dicho que es un hecho", time: 185.3 },
  { text: "No la pierdas no hay derecho", time: 187.3 },
  { text: "No te olvides", time: 189.3 },
  { text: "Que la vida", time: 191.3 },
  { text: "Casi nunca está dormida", time: 193.3},
  { text: "Ella sabía que él sabía", time: 198.5 },
  { text: "Él sabía, ella sabia", time: 201.5 },
  { text: "Él sabía, ella sabía", time: 203.5 },
  { text: "Y se olvidaron", time: 205.5 },
  { text: "De sus flores amarillas", time: 207 },
];

// --- Variables de sincronización ---
var offset = 0.0; // <- modifica este valor aquí si quieres un ajuste fijo
var currentIndex = -1;
var rafId = null;

// --- Funciones auxiliares ---

function findIndexAtTime(t){
  if (lyricsData.length === 0) return -1;
  if (t < lyricsData[0].time) return -1;
  for (var i = lyricsData.length - 1; i >= 0; i--){
    if (t >= lyricsData[i].time) return i;
  }
  return -1;
}

function showLine(i, t) {
  if (i === -1) {
    lyrics.style.opacity = 0;
    lyrics.innerHTML = "";
    currentIndex = -1;
    return;
  }

  var line = lyricsData[i];
  var nextStart = (i + 1 < lyricsData.length) ? lyricsData[i + 1].time : (line.time + 6);
  var start = line.time;
  var end = nextStart;

  var fadeInDuration = 0.25;
  var fadeOutDuration = 0.25;

  var opacity = 1;
  if (t < start) opacity = 0;
  else if (t < start + fadeInDuration) {
    opacity = (t - start) / fadeInDuration;
  } else if (t > end - fadeOutDuration) {
    opacity = Math.max(0, (end - t) / fadeOutDuration);
  } else {
    opacity = 1;
  }

  if (currentIndex !== i) {
    lyrics.innerHTML = line.text;
    currentIndex = i;
  }
  lyrics.style.opacity = opacity;
}

// --- Bucle de sincronización ---
function syncLoop() {
  var t = audio.currentTime + offset;
  var idx = findIndexAtTime(t);
  showLine(idx, t);
  rafId = requestAnimationFrame(syncLoop);
}

audio.addEventListener('play', function(){
  if (rafId) cancelAnimationFrame(rafId);
  syncLoop();
});
audio.addEventListener('pause', function(){
  if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
});
audio.addEventListener('seeking', function(){
  var t = audio.currentTime + offset;
  showLine(findIndexAtTime(t), t);
});
audio.addEventListener('loadedmetadata', function(){
  showLine(findIndexAtTime(audio.currentTime + offset), audio.currentTime + offset);
});

// --- Calibración por ESPACIO (sin interfaz visible) ---
// Si NO quieres la calibración por ESPACIO tampoco, comenta o borra este evento.
window.addEventListener('keydown', function(e){
  var active = document.activeElement;
  if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
    return;
  }

  if (e.code === 'Space') {
    e.preventDefault();
    var tNow = audio.currentTime;
    var idxNow = findIndexAtTime(tNow + offset);
    var targetIndex = idxNow + 1;
    if (targetIndex >= lyricsData.length) targetIndex = lyricsData.length - 1;
    if (targetIndex < 0) targetIndex = 0;

    var targetStart = lyricsData[targetIndex].time;
    offset = targetStart - tNow;

    // si quieres ver el offset temporalmente, puedes usar consola:
    // console.log('Nuevo offset:', offset);
    // actualizar visual inmediatamente
    showLine(findIndexAtTime(tNow + offset), tNow + offset);
  }
});

// --- Mantenimiento de tu función de título sin cambios ---
function ocultarTitulo() {
  var titulo = document.querySelector(".titulo");
  if (!titulo) return;
  titulo.style.animation =
    "fadeOut 3s ease-in-out forwards";
  setTimeout(function () {
    titulo.style.display = "none";
  }, 3000);
}
setTimeout(ocultarTitulo, 216000);

// === FIN del script ===