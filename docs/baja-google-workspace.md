# Baja de Google Workspace — impacto y runbook

> Análisis hecho el **2026-11-28**. Objetivo: dejar de pagar los ~USD 20/mes de
> Google Workspace sin romper el login del backoffice, el form de contacto de la
> landing ni perder el dominio. Complementa `domain-migration.md`, que es el mapa
> de dónde vive cada cosa.
>
> **Decisión de Ivan (2026-11-28), en dos pasos:** primero, nadie lee `hola@`;
> después, **el sitio se queda solo con WhatsApp**. El mail salió del sitio por
> completo — no hay dirección publicada, no hay formulario, no hay Resend.
> **Mergeado a `master` el 2026-11-30** (commit `922654f`), pero **sin deployar**:
> ese mismo día Vercel pausó el team por exceder el fair use del plan Hobby, el
> build de producción falló con *"Account is blocked."* y todos los dominios
> devuelven `402 DEPLOYMENT_DISABLED`. Cuando se levante la pausa, producción
> vuelve al último deploy viejo (`835a557`, con form y mail) hasta que haya un
> deploy nuevo. Lo demás es trabajo de consolas.

## EJECUTADO — Workspace CANCELADO el 2026-12-15

La suscripcion esta dada de baja: el Admin console muestra **"No hay
suscripciones"**. Business Starter Flexible, 3 licencias, USD 17,64/mes.
**Se cancelo la suscripcion; NO se borro la organizacion** — el flujo remite al
acuerdo de Cloud Identity, asi que las cuentas sobreviven. En esa pantalla queda
un link **"O elimina tu cuenta"**: ese es el que nunca hay que tocar.

- **Hasta el 4 feb 2027** se puede volver a suscribir y **recuperar la data**.
- Queda un cargo prorrateado del 1 al 15 dic 2026 en la factura final.
- Las notificaciones de facturacion ya van a `ivandanker93@gmail.com`.
- Google reporto que se eliminan 30,9 MB, **19 documentos** y 181 correos.

Antes de cancelar se verifico que **nada que se use dependa de Workspace**:
DonWeb, la Gemini key de pausa-agents y Search Console ya estaban en el gmail
personal. Lo unico que colgaba de `ivan@pausastudio.com.ar` y se usa era
**meshy.ai**, que se migro al gmail ese mismo dia (Meshy exige confirmar desde
las dos casillas, asi que despues de cancelar hubiera sido imposible).

**Pendientes:** ponerle contrasena propia a meshy.ai, quitar el token `o8x33t...`
y el MX/SPF de Google del DNS, el desarme de Clerk y las env vars de Resend.

## ESTADO 2026-12-15 — este runbook esta SUPERADO en su parte mas importante

> Lo que sigue abajo se conserva como registro del analisis, pero **la Fase 0
> completa ya no aplica**: existia para no perder el login de Google del
> backoffice, y ese login **ya no existe**.

**Que cambio desde el 2026-11-30:**

1. **Clerk salio del backoffice.** El login es propio (usuario + contrasena,
   scrypt + JWT; ver `backoffice/CLAUDE.md` y
   `backoffice/docs/auth-propia-rollout.md`), mergeado y **en produccion** el
   2026-12-15. El backoffice **no toca Google en ningun punto**. Con eso se cae
   el motivo entero de la Fase 0: ya no hay que preservar el OAuth client, ni el
   proyecto GCP, ni la identidad `ivan@pausastudio.com.ar`, ni Cloud Identity
   free. El consent screen *Internal* dejo de importar.
2. **Se confirmo lo que estaba "(a confirmar)" sobre el consent screen**, y era
   lo peor: el proyecto `pausa-studio-493016` tiene el consent screen en
   **Interno**. Un gmail personal **no entraba**, antes de cualquier baja
   (`Error 403: org_internal`, verificado empiricamente). Los logins de gmails
   que figuraban en Clerk eran por **email+password**, no por Google.
3. **Agregar el gmail como Owner del proyecto GCP es imposible**: lo rechaza la
   policy de organizacion `constraints/iam.allowedPolicyMemberDomains` (Uso
   compartido restringido al dominio). El plan B de la Fase 0 era el unico
   camino, y quedo sin objeto al sacar Clerk.
4. **La pausa de Vercel se levanto** (el team esta en Pro). Pero el deploy de la
   landing que fallo durante la pausa **nunca se rehizo**, asi que hasta hoy
   produccion siguio sirviendo el build viejo **con el formulario y el
   `mailto:hola@`**. Sacarlo del repo no lo saco del aire.

**Decision de Ivan (2026-12-15): el correo del dominio se abandona.** No va
reenviador (ni ImprovMX ni ForwardEmail). *"No lo vamos a usar mas el correo."*
Queda explicitamente descartado el default que proponia este doc mas abajo
("Quedarse sin MX... es un riesgo que no compra nada"). El riesgo que se acepta
a cambio: cualquier servicio que haya quedado registrado con una direccion
`@pausastudio.com.ar` y mande un aviso de renovacion o un codigo de verificacion
**lo pierde en silencio**. Por eso el cambio de contacto de los servicios se hace
**mientras los buzones todavia andan**, no despues.

**DonWeb: VERIFICADO el 2026-12-15, no es un riesgo.** Este doc lo listaba como
la mina principal; no lo es. La cuenta de DonWeb ya esta a nombre de **Ivan
Dankiewicz / ivandanker93@gmail.com** (cliente 116231733) y los tres dominios
cuelgan de ahi: `pausastudio.com.ar` (vence 10/06/2027), `pausastudio.store` y
`pausastudio.online` (ambos *bonificados* hasta la misma fecha). El panel del
`.com.ar` **no expone ningun contacto por dominio** — sus secciones son General,
Nameservers y Zona DNS, Seguridad y bloqueo, Pago y renovacion, Traslado y Baja —
asi que el unico mail en juego es el de la cuenta, que ya es el gmail. **No hay
nada que cambiar.** Ivan lo marco antes de que lo verificaramos y tenia razon.

**Orden vigente (reemplaza al runbook de abajo):**

1. **Deployar la landing** sin mail ni formulario. Es lo unico que hoy publica
   una direccion.
2. **Auditar los 3 buzones y cambiar el mail de contacto de cada servicio** al
   gmail personal, con Workspace todavia pago. **DonWeb ya esta verificado y no
   hace falta tocarlo** (ver arriba). Quedan por mirar: Porkbun, Resend,
   Meta/Instagram, Search Console y AI Studio (la `GEMINI_API_KEY` de
   pausa-agents). Atajo util: myaccount -> Seguridad -> conexiones con terceros
   lista todo lo que use "Iniciar sesion con Google".
3. **Export** (Takeout / Data Export) de los 3 buzones.
4. **Cloud Console**: reemitir la Gemini key bajo el gmail, pasar Search Console
   al gmail, borrar el OAuth client de Clerk. **Antes de esto**, un login real en
   `backoffice.pausastudio.com.ar` con el login nuevo: mientras el proyecto GCP
   exista, el rollback sigue siendo promover el deploy viejo.
5. **Cancelar la suscripcion.** Cancelar, **nunca** "borrar la cuenta de la
   organizacion" (sigue valiendo lo de abajo: una de las dos opciones del flujo
   borra la cuenta).
6. **Recien ahi** sacar `MX @ -> smtp.google.com` y el SPF de Google, que a esa
   altura ya no describen nada. **Dejar los dos `google-site-verification`.**

## Resumen

1. Lo que se paga son **tres buzones** (`hola@`, `ivan@`, `mili@`) y nada más.
2. Lo que de verdad cuelga de Workspace **no es el mail: es la identidad**. El
   login del backoffice va Clerk → Google OAuth → proyecto GCP
   `pausa-studio-493016`, y el único acceso conocido a ese proyecto es
   `ivan@pausastudio.com.ar`, que es una cuenta de Workspace.
3. Dato que cambia todo: según la doc de Google, **cancelar la suscripción NO
   borra las cuentas**. *"Canceling Google Workspace doesn't remove user accounts,
   groups, or your organizational structure. These items remain unless you delete
   your organization's Google Account."* Lo que se borra es la **data** de
   Gmail/Drive.
   **(a confirmar)** La doc agrega que Cloud Identity free *"remains available
   unless you delete your entire account"*, pero la frase es **condicional**
   (*"If you have Cloud Identity…"*) y **en ningún lado dice que una cuenta
   cancelada siga pudiendo iniciar sesión**. O sea: es probable que la identidad
   `ivan@pausastudio.com.ar` sobreviva para el OAuth, pero no está confirmado.
   La condición mínima es **cancelar, nunca "borrar la cuenta de la
   organización"** — y, por las dudas, sacarse la dependencia de encima (Fase 0).

## La condición de Ivan: no perder el acceso al backoffice

> "eso tiene que quedar con nuestros mails personales, que creo que hoy sigue así"

Hay que separar dos cosas que suenan iguales y no lo son:

| | Qué es | ¿Está en riesgo? |
|---|---|---|
| **Con qué mail entrás** | El usuario de Clerk (`ivan@gmail`, `mili@gmail`…) | Si son gmails personales, **no**. Es lo que Ivan cree y es muy probable. **(a confirmar)** |
| **A través de qué app entrás** | El **OAuth client** de Google, que vive en el proyecto GCP `pausa-studio-493016`, cuyo acceso conocido es `ivan@pausastudio.com.ar` | **Sí.** Y no lo arregla que tu usuario sea un gmail. |

Dicho simple: el riesgo no está en *con qué mail entrás* sino en *qué app te deja
entrar*. El botón "Continue with Google" depende de un OAuth client registrado en un
proyecto de Google al que hoy solo entra una cuenta de Workspace. Mientras ese
proyecto exista, entrar con un gmail personal funciona igual que siempre y esta baja
no lo toca. Si el proyecto desaparece, el botón deja de funcionar **para todos los
usuarios, gmail incluidos** — porque es la misma app para todos.

**Corrección (2026-11-30).** Una versión anterior de este doc decía que se podía
"quedar afuera aun con gmail personal" sin aclarar la condición. Ivan marcó que no
cerraba y **tenía razón sobre el mecanismo**: dar de baja el mail no es lo que rompe
el login. Lo que la doc de Google sí dice, y lo que no:

- **Cancelar no toca las cuentas ni la organización:** *"canceling Google Workspace
  doesn't remove user accounts, groups, or your organizational structure. These items
  remain unless you delete your organization's Google Account."* Ojo: esa frase habla
  de **cuentas, grupos y estructura**; no menciona los proyectos de Google Cloud ni
  los OAuth clients, y no se encontró ninguna página de Google que los cubra para este
  caso (buscado el 2026-11-30). Que cancelar no toque el OAuth client es una
  **inferencia fuerte, no un dato verificado**.
- **Borrar la cuenta de la organización sí, y explícitamente:** el procedimiento de
  Google dice que antes *"you need to delete all associated Google Cloud projects and
  folders"*. Borrar la org **obliga** a borrar `pausa-studio-493016`, y con él el
  OAuth client. Es la **única vía documentada** de perder el client; el caso
  sole-owner (ver "Las minas", punto 1) sigue **sin documentar**, así que "es un solo
  escenario" es lo que se sabe hoy, no una garantía.
- **Cuidado con el flujo de cancelación:** una de las dos opciones borra la data **y
  la cuenta** (los usuarios pasan a *unmanaged consumer accounts*). La otra borra la
  data en 90 días y **conserva la cuenta**. Hay que elegir la segunda.

**Y quedan tres chequeos abiertos que están *debajo* de la premisa de Ivan**, o sea
que pueden invalidarla sin que Workspace tenga nada que ver:

1. Que los usuarios del backoffice sean efectivamente los gmails personales.
2. **El consent screen.** Si el OAuth client es *Internal*, solo autentica cuentas de
   la organización: un gmail personal **no entra hoy**, antes de cualquier baja.
3. Con qué cuenta de Google se abren el dashboard de Clerk y la consola de GCP.

El de Clerk se puede mirar ya — Clerk no está en Vercel, así que la pausa del team no
lo afecta.

**Y no hay plan B del lado de Clerk:** su doc es explícita — *"For production
instances, you must provide custom credentials"*; las credenciales compartidas de
Clerk son solo para instancias de development. El backoffice de producción no puede
caer a la app de Google de Clerk: necesita un OAuth client propio y vivo.

**No se pudo verificar desde acá** (el dashboard de Clerk no tiene sesión iniciada
en ese Chrome, y `backoffice.pausastudio.com.ar` también pidió login; no se entró).
Son tres chequeos de dos minutos:

1. **Clerk → Users**: Ivan dice que los usuarios ya son los gmails personales y
   que agregarlos es trivial — muy probablemente esté bien y no haya nada que
   hacer acá. Queda como chequeo de 30 segundos, no como tarea. **(a confirmar)**
2. **Un login que no pase por Google** (identidad email+password en Clerk), como
   seguro del escenario de arriba. **Probablemente no haga falta para ahorrarse los
   USD 20** —si solo cancelás, lo más razonable es que el OAuth client siga en pie—
   pero eso vale **una vez que pasen los tres chequeos de arriba**, sobre todo el del
   consent screen.
   Hace falta el día que quieras borrar la cuenta de la organización. Ojo con la
   mecánica: la doc de Clerk documenta **crear** un usuario con contraseña, y que la
   estrategia *Password* se habilita en User & authentication, pero **no documenta
   agregarle contraseña a un usuario que ya existe** desde el dashboard — la página
   del perfil solo lista *"updating their information, impersonating, locking,
   banning, or deleting"*. En la práctica se setea desde el Account Portal estando
   logueado, o se crea un usuario nuevo con contraseña. **(a confirmar)**
3. **GCP → IAM**: darle Owner al gmail, o el plan B de la Fase 0 (OAuth client
   nuevo bajo un proyecto propio).

> **De paso, algo que no es parte de esta baja pero conviene mirar:** la pantalla
> de login del backoffice ofrece **"Don't have an account? Sign up"**. Si Clerk no
> tiene restricciones de registro, cualquiera que llegue a la URL puede crearse una
> cuenta — y la herramienta no filtra por dueño: **todo usuario autenticado ve y
> gestiona TODOS los proyectos**. Revisar Clerk → **Restrictions** (allowlist de
> dominios/mails o directamente cerrar el sign-up). **(a confirmar)**

## Inventario de impacto

### A. Se rompe seguro — hay que resolverlo

| Qué | Dónde | Detalle |
|---|---|---|
| Los 3 buzones | DNS: `MX @ → smtp.google.com` (prio 1, verificado hoy) | Dejan de recibir cuando se corte. |
| ~~Form de contacto de la landing~~ | — | **Resuelto: el form ya no existe.** Ver abajo. |
| ~~2 `mailto:` públicos~~ | — | **Resuelto: el mail ya no está en el sitio.** |
| Data de Gmail/Drive | — | *"will be deleted and can't be restored"*. Export (Takeout / Data Export) **antes**. |

> **Antes de apagar nada: lo más probable es que `hola@` tenga mail sin leer.**
> Ivan dice que nadie abre esa casilla, y el form de la landing viene entregando
> ahí. **(a confirmar:** el valor real de `CONTACT_EMAIL_TO` en producción no se
> verificó — está en Vercel.**)** Si se confirma, hay consultas de clientes
> esperando respuesta hace meses: abrir y vaciar esa casilla es el paso 0 de todo
> esto, y probablemente lo más valioso que sale de este análisis.

> **La bomba de tiempo, desactivada.** Mientras existió el form, si `hola@` dejaba
> de recibir aunque fuera unas horas, cada consulta rebotaba y Resend metía la
> dirección en su **lista de supresión** — invisible en el plan free (trampa #4 de
> `domain-migration.md`, ya nos pasó). El form respondía "ok" y los leads se
> perdían en silencio. **Al sacar el form, ese riesgo desaparece**: ya no hay nada
> que dependa de que un buzón reciba.

### B. No se rompe — verificado

- **El backoffice no manda un solo mail.** Grep en `app/`, `lib/`, `components/`:
  cero `resend`, cero `smtp`, cero `sendMail`. Presupuestos y briefings se bajan
  como PDF.
- **Resend quedó sin uso** al sacar el form, así que no hay nada que romper por
  ese lado. (Dato por si alguna vez se vuelve a mandar mail: su SPF y DKIM viven
  en `send.pausastudio.com.ar`, `TXT send` y `resend._domainkey`, independientes
  de Google — el FROM `hola@pausastudio.com.ar` salía igual aunque el buzón no
  existiera.)
- **Clerk manda sus mails con DKIM propio** (`clkmail.backoffice`,
  `clk._domainkey.backoffice`, `clk2._domainkey.backoffice`). Nada que ver.
- **Vercel** está en `ivandanker93@gmail.com`, no en Workspace. Neon y Blob cuelgan
  de la cuenta de Vercel.
- **La zona DNS** está en Vercel DNS (NS delegados desde DonWeb), no en Google.
- **`creado_por`** guarda el userId de Clerk como string suelto y **nada filtra por
  él** (`lib/auth.ts`, route handlers): si entrás con otra identidad, seguís viendo
  y editando todas las fichas. No hay riesgo de perder acceso a datos.

### C. Las minas — esto es lo que importa

1. **El proyecto GCP `pausa-studio-493016`** tiene el OAuth client del login.
   **Verificado hoy en tu Chrome:** con `ivandanker93@gmail.com` activo, la consola
   dice *"Necesitas acceso adicional al proyecto"* y lista
   `resourcemanager.projects.get (falta)`. **Tu gmail no ve el proyecto.**
   Qué pasa si la identidad dueña desaparece siendo sole owner: **la doc de Google
   no lo dice** (buscado el 2026-11-30; no hay página de "project suspension", y
   ninguna de las que sí existen cubre el caso). Lo que sí está documentado es que
   un proyecto dado de baja *"becomes unusable"* y se borra a los 30 días, y que
   borrar la cuenta de la organización **exige** borrar los proyectos antes.
   **(a confirmar)** el caso sole-owner. Cancelar≠borrar lo mitiga, pero no hay
   ninguna razón para depender de eso.
2. **Con qué Google entrás a Clerk y al backoffice.** No se pudo verificar: el
   dashboard de Clerk no tiene sesión iniciada en ese Chrome. **(a confirmar)**
3. **Consent screen Internal vs External.** Si es *Internal*, solo autentican
   usuarios de la organización. **(a confirmar** — requiere entrar con
   `ivan@pausastudio.com.ar`, pidió password y no se avanzó.**)**
4. **El plan de facturación.** Google: *"If you're on an Annual/Fixed-Term Plan,
   you'll be charged for the remaining balance of your contract."* Si está en
   anual, cancelar hoy **factura lo que falta del año**. Mirarlo antes de apretar.
5. **Servicios registrados con esas direcciones.** Hay que buscar en los 3 buzones
   los mails de "bienvenida / verificá tu cuenta / factura". Candidatos:
   **DonWeb/NIC.ar** (el `.com.ar` vence **10/06/2027** — si el aviso de renovación
   va a un buzón muerto, se pierde el dominio), Porkbun, la cuenta de **Resend**,
   **Meta/Instagram**, **Search Console**, y la `GEMINI_API_KEY` que usa
   pausa-agents (las keys de AI Studio cuelgan de una cuenta Google y de un
   proyecto). **(a confirmar, uno por uno)**

## Qué se hizo en el sitio (ya ejecutado, 2026-11-28)

El sitio ya no tiene mail. Cambios en el repo `landing`, **sin commitear**:

- **Footer**: el `mailto:hola@…` pasó a ser un link de **WhatsApp**.
- **`/contacto`**: se fue el bloque "Email" y el formulario. En su lugar hay un
  **disparador de WhatsApp** (`app/contacto/WhatsappStarter.tsx`): el visitante
  elige qué busca (catálogo / a medida / otra cosa), escribe un detalle opcional
  y el botón abre `wa.me` con el mensaje ya armado. No hay POST ni backend.
- **Borrados**: `app/api/contact/route.ts`, `app/contacto/ContactForm.tsx` y las
  dependencias `resend`, `react-hook-form`, `@hookform/resolvers`, `zod`.
- Docs actualizados: `README.md`, `CLAUDE.md`, `.env.local.example`.
- `npm run build` ✅ y verificado en el navegador (desktop + mobile): cero
  `mailto:` y cero `<form>` en todo el sitio.

**Consecuencia para esta baja:** ya **no hay ninguna dependencia de mail** en la
landing. Resend queda sin uso, y con él sus registros DNS.

**Pero el dominio sí tiene que seguir recibiendo.** Sacar el mail como *canal de
contacto* no es lo mismo que dejar de recibir *mail de cuentas*: a
`@pausastudio.com.ar` le llegan avisos de renovación, códigos de verificación y
mails de seguridad de Google — y el plan deja viva a propósito la identidad
`ivan@pausastudio.com.ar`. Por eso el default es un **catch-all reenviado al
gmail** (ImprovMX free: 1 dominio, 25 alias, 500/día; o ForwardEmail.net), que
cuesta USD 0 y atrapa todo lo que llegue, incluido quien tenga la dirección vieja.
Quedarse **sin MX** solo es una opción razonable **después** de la auditoría de
servicios de la Fase 0, y aun así es un riesgo que no compra nada.

## Runbook — el orden no es negociable

### FASE 0 — antes de tocar nada (sin esto te podés quedar afuera)

1. **Clerk**: agregar tu `@gmail.com` como segundo usuario del backoffice (o una
   identidad email+password) y **probar entrar con eso**. Es el seguro contra todo
   lo demás.
2. **GCP**: entrar a `pausa-studio-493016` con `ivan@pausastudio.com.ar` → IAM →
   agregar `ivandanker93@gmail.com` como **Owner**. De paso anotar: ¿el proyecto
   está dentro de una organización? ¿el consent screen es Internal o External?
   **Si esto no se puede** —porque el consent screen es *Internal*, o porque una
   policy de la organización no deja poner un gmail como Owner— el plan B saca la
   dependencia de raíz: **crear un proyecto GCP nuevo bajo el gmail, generar ahí un
   OAuth client nuevo** (redirect URI
   `https://clerk.backoffice.pausastudio.com.ar/v1/oauth_callback`, JS origin
   `https://backoffice.pausastudio.com.ar`) y **reemplazar client ID + secret en
   Clerk**. Ojo: según `backoffice/docs/configuraciones.md`, esas credenciales
   **se comparten entre EASIE y las social connections** de Clerk — cambiarlas en
   un lado las cambia en los dos.
2b. **Cloud Identity**: en Admin console → Facturación → Suscripciones, mirar si
   figura *Cloud Identity Free*. Si la consola ofrece agregarlo, agregarlo **antes**
   de cancelar — es lo que debería mantener vivas las identidades.
3. **Search Console**: agregar el gmail como propietario de la propiedad de dominio.
4. **Recovery de `ivan@pausastudio.com.ar`**: poner el gmail y el celular como
   mail/teléfono de recuperación de esa cuenta. Es la identidad que queremos
   mantener viva para el OAuth; si pierde el buzón y no tiene recovery, se pierde
   la cuenta.
5. **Billing de Workspace**: ver si el plan es *Flexible* o *Annual/Fixed-Term*.
6. **Auditoría de cuentas**: buscar en los 3 buzones "bienvenid / verific / factura
   / invoice" y cambiar el mail de contacto de cada servicio que aparezca.
   **DonWeb primero.**
7. **Abrir `hola@` y contestar lo que haya quedado colgado.** Si el form viene
   entregando ahí y nadie la lee, hay leads sin responder.
8. **Export** de los 3 buzones (Data Export / Takeout).

### FASE 1 — deployar el sitio sin mail y limpiar Vercel

8. **Deployar la landing** con los cambios de "Qué se hizo en el sitio". Desde ahí
   el sitio no publica ninguna dirección de mail ni tiene form.
9. **Vercel → proyecto `landing` → Environment Variables**: borrar
   `RESEND_API_KEY`, `CONTACT_EMAIL_TO` y `CONTACT_EMAIL_FROM`. Ya no las lee
   nadie. *(La `RESEND_API_KEY` sigue en tu `.env.local` local — no la toqué para
   no destruir la única copia de un secreto. Borrala vos cuando quieras.)*
10. **Crear el reenvío** (esto no es opcional): cuenta en **ImprovMX**, agregar
    `pausastudio.com.ar` y un **catch-all** hacia tu gmail — así cae ahí todo lo
    que llegue al dominio, no solo `hola@`. **Todavía no tocar el MX.**

### FASE 2 — el corte

11. **MX**: en Vercel DNS, borrar `MX @ → smtp.google.com` (prio 1) y cargar los
    de ImprovMX.
12. **SPF**: `TXT @ "v=spf1 include:_spf.google.com ~all"` ya no describe nada
    real. Reemplazarlo por el include que indique ImprovMX.
13. **Registros de Resend**: `MX send`, `TXT send` y `resend._domainkey` quedan
    sin uso al no haber form. Se pueden borrar — pero **recién después** de
    confirmar que el deploy sin form está en producción. Si algún día volvés a
    mandar mail desde el dominio, hay que rehacer la verificación.
14. **TXT de verificación**: hay **dos** `google-site-verification` (verificado
    hoy). **Dejar los dos.** `3Isxxaf…` es el de Search Console y se necesita;
    `o8x33t…` sostiene el reclamo del dominio por parte de la organización que
    estamos dejando viva a propósito.
15. **Cancelar la suscripción** en el Admin console. **Cancelar, NO "borrar la
    cuenta de la organización".** Las cuentas deberían quedar como Cloud Identity
    free y el proyecto GCP no quedar huérfano **(a confirmar — ver Resumen §3;
    por eso la Fase 0 existe)**. (Resuscripción: 51 días; el proceso termina a
    los 84.)

### FASE 3 — verificar y cerrar

16. Logout/login en `backoffice.pausastudio.com.ar` con Google — que el OAuth siga
    andando. Si la Fase 0 se hizo bien, ya tenés un login de respaldo.
17. Probar que pausa-agents siga generando imágenes (la `GEMINI_API_KEY`).
18. Abrir `www.pausastudio.com.ar/contacto` y mandar un WhatsApp de prueba desde
    el disparador.
19. Actualizar `domain-migration.md` y `backoffice/docs/configuraciones.md`: el
    mail de bandeja ya no es Google Workspace, y el sitio no manda mails.
20. **Dar de baja la cuenta de Resend** si no se usa en ningún otro lado.

## Lo que NO hay que hacer

- **No borrar la cuenta de la organización.** Ahí sí se van las identidades, el
  proyecto GCP y con él el login del backoffice.
- **No volver a poner un mail o un form en el sitio** sin decidirlo de nuevo a
  conciencia: hoy el único canal es WhatsApp, y si
  `NEXT_PUBLIC_WHATSAPP_NUMBER` queda en placeholder el sitio se queda **sin
  ningún canal** (el FAB se oculta y `/contacto` cae al fallback de Instagram).
- **No borrar los registros de Resend antes** de que el deploy sin form esté en
  producción.
- **No probar envíos a una dirección antes de que su buzón esté activo** — Resend
  la suprime y en el plan free no se puede desuprimir desde el panel.
