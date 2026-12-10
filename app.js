'use strict';

// 1. Strict allowlist sanitization for ?clinica= URL parameter (XSS-safe, textContent only)
const params = new URLSearchParams(window.location.search);
const rawClinic = params.get('clinica');
const sanitizedClinic = rawClinic
  ? rawClinic.replace(/[^\p{L}\p{N}\s.\-&']/gu, '').trim().slice(0, 50)
  : '';
const clinicName = sanitizedClinic || 'tu clínica';

if (sanitizedClinic) {
  const banner = document.getElementById('personal-banner');
  if (banner) {
    banner.textContent = `DEMO PERSONALIZADA PREPARADA PARA: ${clinicName.toUpperCase()}`;
    banner.classList.add('visible');
  }
  const simName = document.getElementById('sim-clinic-name');
  if (simName) simName.textContent = `${clinicName} · Recepción IA`;
  const inlineName = document.getElementById('chat-clinic-inline');
  if (inlineName) inlineName.textContent = clinicName;
  document.title = `Demo IA 24/7 para ${clinicName} | Kinetra Lab`;
}

// 2. Interactive Clinic AI Simulator (Zero innerHTML, strict textContent)
const chatLog = document.getElementById('chat-log');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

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

function simulateReply(userText) {
  const t = userText.toLowerCase();
  if (t.includes('dolor') || t.includes('urgencia') || t.includes('sangr') || t.includes('hablar con alguien')) {
    return {
      text: `Entiendo que es urgente. Como asistente virtual no realizo valoraciones médicas ni recojo datos clínicos: he enviado una alerta prioritaria a recepción de ${clinicName} para que te contacten de inmediato. Si es una emergencia grave, llama al 112.`,
      meta: '⚡ Guardrail Art. 9 activo → Derivación 1-clic a recepción humana',
    };
  }
  if (t.includes('precio') || t.includes('cuesta') || t.includes('tarifa') || t.includes('valoración') || t.includes('valoracion')) {
    return {
      text: `En ${clinicName} la primera valoración personalizada te permite obtener un presupuesto exacto sin sorpresas. Tenemos disponibilidad mañana a las 11:30 y a las 17:00. ¿Qué franja prefieres para reservarte?`,
      meta: '✓ Minimización RGPD: solo nombre y horario · Sin datos médicos',
    };
  }
  if (t.includes('cita') || t.includes('hueco') || t.includes('tarde') || t.includes('mañana') || t.includes('reservar') || t.includes('17') || t.includes('11')) {
    return {
      text: `¡Perfecto! Tengo libre este jueves a las 17:30 o el viernes a las 18:15 en ${clinicName}. Indícame tu nombre y qué horario prefieres para confirmar y enviarte un recordatorio 24h antes.`,
      meta: '📅 Sincronizado con Google Calendar / Cal.com · Idempotencia wamid',
    };
  }
  return {
    text: `Gracias por escribir a ${clinicName}. Puedo informarte de horarios, tratamientos generales o reservarte cita en menos de 1 minuto (por privacidad, no envíes síntomas ni informes médicos por aquí). ¿Qué horario prefieres?`,
    meta: '✓ Respuesta < 5s · LLM UE (Zero-Data-Retention) · Poda ≤72h',
  };
}

function handleUserSend(text) {
  const clean = text.trim().slice(0, 300);
  if (!clean) return;
  appendMessage(clean, 'user');
  window.setTimeout(() => {
    const reply = simulateReply(clean);
    appendMessage(reply.text, 'bot', reply.meta);
  }, 300);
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

  document.getElementById('val-leads').textContent = `${missedPerWeek} / sem`;
  document.getElementById('val-ticket').textContent = `${ticket} €`;
  document.getElementById('val-conv').textContent = `${Math.round(conv * 100)}%`;
  document.getElementById('roi-monthly').textContent = `+${revenueMonth.toLocaleString('es-ES')} €/mes`;
  document.getElementById('roi-patients').textContent = `${patientsMonth} pacientes`;
  document.getElementById('roi-multiple').textContent = `${roiMultiple}x ROI`;
}

[missedEl, ticketEl, convEl].forEach((el) => {
  if (el) el.addEventListener('input', updateRoi);
});
updateRoi();
