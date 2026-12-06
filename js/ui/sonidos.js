// Sonidos cortos y suaves, generados en el navegador (sin archivos de audio).
// Se pueden apagar con el botón de la barra del asistente; la preferencia se guarda en este navegador.
// Nunca suenan solos al abrir la página: los navegadores solo permiten audio después de un clic o una tecla.

const CLAVE = 'aa.sonido';
let ctx = null;

export const sonidoActivo = () => {
  try { return localStorage.getItem(CLAVE) !== 'no'; } catch { return true; }
};
export const activarSonido = (si) => {
  try { localStorage.setItem(CLAVE, si ? 'si' : 'no'); } catch { /* sin guardado */ }
};

// Notas (Hz) y duración (s) de cada sonido.
const SONIDOS = {
  enviar: [[660, 0.06]],                              // un toque corto al enviar
  respuesta: [[784, 0.09], [988, 0.12]],              // dos notas que suben: llegó la respuesta
  aviso: [[880, 0.12], [698, 0.18]],                  // dos notas que bajan: algo necesita atención
  exito: [[523, 0.08], [659, 0.08], [784, 0.16]],     // tres notas: solicitud enviada
};

export function sonar(nombre) {
  if (!sonidoActivo() || !SONIDOS[nombre]) return;
  try {
    ctx ??= new (window.AudioContext ?? window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    let t = ctx.currentTime + 0.01;
    for (const [frecuencia, duracion] of SONIDOS[nombre]) {
      const osc = ctx.createOscillator();
      const vol = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frecuencia;
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(0.08, t + 0.015); // volumen bajo
      vol.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
      osc.connect(vol).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duracion + 0.02);
      t += duracion * 0.85;
    }
  } catch { /* sin audio: no pasa nada */ }
}
