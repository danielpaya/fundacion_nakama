/**
 * Orquestación de contacto.html: además de los data-config genéricos (que
 * ya llena site-config-render.js), arma el enlace de WhatsApp
 * "click-to-chat" (wa.me/<numero>), que necesita el número limpio de
 * espacios/signos y por eso no encaja en el mapeo genérico mailto:/tel:
 * de site-config-render.js.
 */

import { qs } from '../core/dom.js';
import { listoConfig } from '../render/site-config-render.js';

listoConfig.then((config) => {
  const numero = (config.whatsapp || '').replace(/\D/g, '');
  if (!numero) return;
  const enlace = qs('#enlace-whatsapp');
  if (enlace) enlace.setAttribute('href', `https://wa.me/${numero}`);
});
