'use strict';

// Specialty presets (tailored copy + realistic Spanish clinic tickets)
const SPECIALTIES = {
  estetica: {
    label: 'Clínica Estética',
    ticket: 280,
    chip1: { label: '💰 Precio / Valoración', prompt: '¿Cuánto cuesta la primera valoración estética?' },
    chip2: { label: '📅 Reservar cita', prompt: 'Quiero pedir cita esta semana por la tarde' },
    chip3: { label: '🚨 Urgencia médica', prompt: 'Tengo inflamación fuerte hoy, necesito hablar con alguien' },
    pricingReply: (name) =>
      `En ${name} la primera valoración personalizada permite darte un presupuesto exacto según tu caso. Tenemos huecos mañana a las 11:30 y a las 17:00. ¿Cuál te viene mejor?`,
  },
  dental: {
    label: 'Clínica Dental',
    ticket: 340,
    chip1: { label: '💰 Limpieza / Implante', prompt: '¿Cuánto cuesta una revisión e higiene dental?' },
    chip2: { label: '📅 Pedir hueco', prompt: 'Busco cita esta semana por la tarde' },
    chip3: { label: '🚨 Dolor de muela', prompt: 'Tengo dolor fuerte y sangrado hoy, es urgencia' },
    pricingReply: (name) =>
      `En ${name} realizamos una revisión diagnóstica inicial para entregarte un plan y presupuesto cerrado sin sorpresas. Hay disponibilidad mañana a las 10:30 o a las 17:30. ¿Cuál reservamos?`,
  },
  fisio: {
    label: 'Clínica de Fisioterapia',
    ticket: 180,
    chip1: { label: '💰 Bono / Sesión', prompt: '¿Cuánto cuesta una sesión o bono de fisioterapia?' },
    chip2: { label: '📅 Agendar sesión', prompt: 'Quiero reservar una sesión esta semana por la tarde' },
    chip3: { label: '🚨 Lesión aguda', prompt: 'Me he lesionado hoy con dolor fuerte, necesito hablar con alguien' },
    pricingReply: (name) =>
      `En ${name} ofrecemos sesiones individuales de 50 min y bonos de seguimiento adaptados. Tenemos hueco libre mañana a las 12:00 y a las 18:00. ¿Cuál prefieres?`,
  },
};

let currentSpec = 'estetica';
let toastTimer = null;

// 1. Strict allowlist sanitization for ?clinica= URL parameter (XSS-safe, textContent only)
const params = new URLSearchParams(window.location.search);
const rawClinic = params.get('clinica');
const sanitizedClinic = rawClinic
  ? rawClinic.replace(/[^\p{L}\p{N}\s.\-&']/gu, '').trim().slice(0, 50)
  : '';
const clinicName = sanitizedClinic || 'tu clínica';

const bannerEl = document.getElementById('personal-banner');
const simClinicEl = document.getElementById('sim-clinic-name');
const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const toastEl = document.getElementById('toast');

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2600);
}

if (sanitizedClinic) {
  if (bannerEl) {
    bannerEl.textContent = `DEMO PERSONALIZADA PREPARADA PARA: ${clinicName.toUpperCase()}`;
    bannerEl.classList.add('visible');
  }
  if (simClinicEl) simClinicEl.textContent = `${clinicName} · Recepción IA`;
  const inlineName = document.getElementById('chat-clinic-inline');
  if (inlineName) inlineName.textContent = clinicName;
  document.title = `Demo IA 24/7 para ${clinicName} | Kinetra Lab`;
}

// 2. Interactive Clinic AI Simulator (Zero innerHTML, strict textContent + typing indicator)
function appendMessage(text, role, meta) {
  if (!chatLog) return;
  const div = document.createElement('div');
  div.className = `msg ${role}`;
  div.textContent = text;
  if (meta) {
    const span = document.createElement('span');
    span.className = 'msg-meta';
    span.textContent = meta;
    div.appendChild(span);
  }
  chatLog.appendChild(div);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function resetChat() {
  if (!chatLog) return;
  chatLog.replaceChildren();
  const displayClinic = sanitizedClinic || SPECIALTIES[currentSpec].label;
  appendMessage(
    `Hola 👋 Soy el asistente virtual de IA de ${displayClinic}. Puedo orientarte sobre horarios o reservarte valoración ahora mismo. Por tu privacidad, no envíes síntomas ni datos médicos por este chat. ¿En qué te ayudo?`,
    'bot',
    'Aviso RGPD Art. 13 · Guardrail activo · Derivación humana 1-clic'
  );
}

function simulateReply(userText) {
  const t = userText.toLowerCase();
  const displayClinic = sanitizedClinic || SPECIALTIES[currentSpec].label;
  if (t.includes('dolor') || t.includes('urgencia') || t.includes('sangr') || t.includes('inflam') || t.includes('hablar con alguien')) {
    return {
      text: `Entiendo que es urgente. Como asistente virtual no realizo valoraciones médicas ni recojo datos clínicos: he enviado una alerta prioritaria a recepción de ${displayClinic} con enlace directo para que te llamen de inmediato. Si es una emergencia grave, llama al 112.`,
      meta: '⚡ Guardrail Art. 9 activo → Alerta enviada a recepción (wa.me/)',
    };
  }
  if (t.includes('precio') || t.includes('cuesta') || t.includes('tarifa') || t.includes('valoración') || t.includes('valoracion') || t.includes('bono') || t.includes('higiene')) {
    return {
      text: SPECIALTIES[currentSpec].pricingReply(displayClinic),
      meta: '✓ Minimización RGPD: solo nombre y horario · Sin datos médicos',
    };
  }
  if (t.includes('cita') || t.includes('hueco') || t.includes('tarde') || t.includes('mañana') || t.includes('reservar') || t.includes('sesión') || t.includes('sesion')) {
    return {
      text: `¡Perfecto! Tengo libre este jueves a las 17:30 o el viernes a las 18:15 en ${displayClinic}. Indícame tu nombre y qué horario prefieres para confirmar y enviarte un recordatorio 24h antes.`,
      meta: '📅 Google Calendar / Cal.com sincronizado · Idempotencia wamid',
    };
  }
  return {
    text: `Gracias por escribir a ${displayClinic}. Puedo informarte de horarios o reservarte cita en menos de 1 minuto (por privacidad, no envíes síntomas ni informes médicos por aquí). ¿Prefieres horario de mañana o de tarde?`,
    meta: '✓ Respuesta < 5s · LLM UE (Zero-Data-Retention) · Poda ≤72h',
  };
}

function handleUserSend(text) {
  const clean = text.trim().slice(0, 300);
  if (!clean || !chatLog) return;
  appendMessage(clean, 'user');

  const typing = document.createElement('div');
  typing.className = 'typing-pill';
  typing.textContent = 'Escribiendo respuesta segura…';
  chatLog.appendChild(typing);
  chatLog.scrollTop = chatLog.scrollHeight;

  window.setTimeout(() => {
    typing.remove();
    const reply = simulateReply(clean);
    appendMessage(reply.text, 'bot', reply.meta);
  }, 360);
}

if (chatForm && chatInput) {
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserSend(chatInput.value);
    chatInput.value = '';
    chatInput.focus();
  });
}

document.querySelectorAll('.chip-btn').forEach((btn) => {
  btn.addEventListener('click', () => handleUserSend(btn.dataset.prompt || btn.textContent || ''));
});

const resetBtn = document.getElementById('sim-reset');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    resetChat();
    showToast('Simulador reiniciado');
  });
}

// 3. ROI Calculator (benchmarked against 99 €/month WhatsApp Pro plan)
const missedEl = document.getElementById('missed-leads');
const ticketEl = document.getElementById('ticket-avg');
const convEl = document.getElementById('conv-rate');

function updateRoi() {
  if (!missedEl || !ticketEl || !convEl) return;
  const missedPerWeek = Number(missedEl.value);
  const ticket = Number(ticketEl.value);
  const conv = Number(convEl.value) / 100;
  const patientsMonth = Math.max(1, Math.round(missedPerWeek * 4 * conv));
  const revenueMonth = patientsMonth * ticket;
  const roiMultiple = (revenueMonth / 99).toFixed(1);
  const paybackCitas = Math.max(1, Math.ceil(99 / ticket));

  document.getElementById('val-leads').textContent = `${missedPerWeek} / sem`;
  document.getElementById('val-ticket').textContent = `${ticket} €`;
  document.getElementById('val-conv').textContent = `${Math.round(conv * 100)}%`;
  document.getElementById('roi-monthly').textContent = `+${revenueMonth.toLocaleString('es-ES')} €/mes`;
  document.getElementById('roi-patients').textContent = `${patientsMonth} citas`;
  document.getElementById('roi-multiple').textContent = `${roiMultiple}x`;
  document.getElementById('roi-payback').textContent = paybackCitas === 1 ? '1 cita' : `${paybackCitas} citas`;
}

[missedEl, ticketEl, convEl].forEach((el) => {
  if (el) el.addEventListener('input', updateRoi);
});

// 4. Specialty Switcher Wiring
document.querySelectorAll('.spec-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const specKey = btn.dataset.spec;
    if (!specKey || !SPECIALTIES[specKey]) return;
    currentSpec = specKey;
    document.querySelectorAll('.spec-btn').forEach((b) => {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });

    const cfg = SPECIALTIES[specKey];
    if (!sanitizedClinic && simClinicEl) {
      simClinicEl.textContent = `${cfg.label} · Recepción IA`;
    }
    const c1 = document.getElementById('chip-1');
    const c2 = document.getElementById('chip-2');
    const c3 = document.getElementById('chip-3');
    if (c1) { c1.textContent = cfg.chip1.label; c1.dataset.prompt = cfg.chip1.prompt; }
    if (c2) { c2.textContent = cfg.chip2.label; c2.dataset.prompt = cfg.chip2.prompt; }
    if (c3) { c3.textContent = cfg.chip3.label; c3.dataset.prompt = cfg.chip3.prompt; }

    if (ticketEl) {
      ticketEl.value = String(cfg.ticket);
      updateRoi();
    }
    resetChat();
    showToast(`Demo adaptada a ${cfg.label}`);
  });
});

updateRoi();
