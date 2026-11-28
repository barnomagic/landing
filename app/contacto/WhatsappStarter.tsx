"use client";

import { useState } from "react";
import { ButtonLink } from "@/app/components/system/Buttons";
import {
  getCustomInquiryMessage,
  getWhatsappLink,
  isWhatsappConfigured,
} from "@/lib/whatsapp";

/**
 * Disparador de WhatsApp: el visitante arma el mensaje acá y el botón abre
 * WhatsApp con el texto ya escrito. Reemplaza al viejo form de contacto por
 * mail — WhatsApp es el único canal de entrada.
 */

const TIPOS = [
  {
    value: "catalogo",
    label: "Un modelo del catálogo",
    intro: "Hola, me interesa un modelo del catálogo.",
  },
  {
    value: "bespoke",
    label: "Un diseño a medida",
    intro: getCustomInquiryMessage(),
  },
  {
    value: "otro",
    label: "Otra cosa",
    intro: "Hola, quería hacerles una consulta.",
  },
] as const;

type Tipo = (typeof TIPOS)[number]["value"];

/** Tope de caracteres: encodeURIComponent infla los acentos (una á ocupa 6
 *  bytes) y el deep-link de WhatsApp trunca URLs largas sin avisar. */
const MAX_DETALLE = 700;

const inputClass =
  "w-full border border-ink/20 bg-offwhite px-4 py-3 text-base text-ink placeholder:text-cement/60 transition-colors focus:border-oxblood focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oxblood";
const labelClass =
  "mb-2 block text-xs font-medium uppercase tracking-[0.2em] text-stone";

export function WhatsappStarter() {
  const [tipo, setTipo] = useState<Tipo>("catalogo");
  const [detalle, setDetalle] = useState("");

  if (!isWhatsappConfigured()) {
    return (
      <p className="text-base leading-[1.7] text-cement">
        Escribinos por Instagram a{" "}
        <a
          href="https://instagram.com/studiopausa.ar"
          target="_blank"
          rel="noopener noreferrer"
          className="text-oxblood underline underline-offset-4"
        >
          @studiopausa.ar
        </a>{" "}
        mientras habilitamos el WhatsApp.
      </p>
    );
  }

  const intro = TIPOS.find((t) => t.value === tipo)?.intro ?? TIPOS[2].intro;
  const limpio = detalle.trim();
  const mensaje = limpio ? `${intro} ${limpio}` : intro;

  // Un emoji cortado al medio por el maxLength deja un surrogate suelto y
  // encodeURIComponent tira URIError. Si pasa, mandamos solo el intro.
  let href: string;
  try {
    href = getWhatsappLink(mensaje);
  } catch {
    href = getWhatsappLink(intro);
  }

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="tipo" className={labelClass}>
          Qué estás buscando
        </label>
        <select
          id="tipo"
          className={inputClass}
          value={tipo}
          onChange={(e) => setTipo(e.target.value as Tipo)}
        >
          {TIPOS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="detalle" className={labelClass}>
          Contanos un poco más
        </label>
        <textarea
          id="detalle"
          rows={5}
          maxLength={MAX_DETALLE}
          className={`${inputClass} resize-y`}
          placeholder="El espacio, una medida aproximada, una idea de tela… lo que tengas."
          value={detalle}
          onChange={(e) => setDetalle(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        <ButtonLink
          href={href}
          external
          variant="oxblood"
          aria-describedby="wa-nota"
        >
          Abrir WhatsApp
        </ButtonLink>
        <p id="wa-nota" className="text-xs leading-[1.7] text-cement">
          Se abre WhatsApp en una pestaña nueva, con el mensaje ya escrito. Lo
          podés editar antes de enviarlo.
        </p>
      </div>
    </div>
  );
}
