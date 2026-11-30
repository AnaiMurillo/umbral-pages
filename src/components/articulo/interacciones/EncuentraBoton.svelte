<script lang="ts">
  // Interacción 2 · Encuentra el botón (Artículo 01, escena 3).
  // Una app de música ficticia. Tarea: cancelar la suscripción.
  //  1. Con trucos: Cuenta → Plan y pagos ("Suspender cuenta" grande, "Cancelar" pequeño
  //     y gris al fondo) → aviso de lo que perderás ("Quedarme" grande, "Sí, cancelar"
  //     pequeño) → cancelada.
  //  2. Diseño claro: la misma tarea con el botón visible y una confirmación neutra.
  // Mide el tiempo, los toques en otra cosa y las pantallas. Solo se muestra en pantalla.
  import { tick } from 'svelte';
  import './movil.css';

  type Pantalla = 'inicio' | 'cuenta' | 'plan' | 'aviso' | 'cancelada' | 'claro-cuenta' | 'claro-confirma' | 'fin';
  type Medida = { ms: number; toques: number; pantallas: number };

  let vista = $state<Pantalla>('inicio');
  let medidas = $state<Medida[]>([]);
  let toques = $state(0);
  let pantallas = 0;
  let inicio = 0;
  let pista = $state('');
  let titulo: HTMLElement | undefined = $state();
  let empezar: HTMLButtonElement | undefined = $state();

  const seg = (ms: number) => (ms / 1000).toLocaleString('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const nToques = (n: number) => `${n} ${n === 1 ? 'toque' : 'toques'} en otra cosa`;
  const nPantallas = (n: number) => `${n} ${n === 1 ? 'pantalla' : 'pantallas'}`;

  async function ir(v: Pantalla) {
    vista = v; pista = '';
    if (v !== 'inicio' && v !== 'fin' && v !== 'cancelada') pantallas += 1;
    await tick();
    titulo?.focus();
  }
  function arrancar(v: 'cuenta' | 'claro-cuenta') {
    pista = '';
    toques = 0; pantallas = 0; inicio = performance.now();
    ir(v);
  }
  function terminar(siguiente: Pantalla) {
    medidas = [...medidas, { ms: performance.now() - inicio, toques, pantallas }];
    ir(siguiente);
  }
  function otraCosa(texto = '') {
    toques += 1;
    pista = texto;
  }
  async function salir() {
    vista = 'inicio'; medidas = []; toques = 0; pista = '';
    await tick();
    empezar?.focus();
  }
  const enDemo = $derived(vista !== 'inicio');
</script>

<div class="ix">
  <div class="ix__rejilla">
    <div class="ix__texto">
      <p class="ix__etiqueta etiqueta">Interacción 2 · Encuentra el botón</p>
      <p class="ix__instruccion">Vas a usar una app de música ficticia. Tu tarea: cancelar la suscripción. Mido cuánto tardas, cuántas veces tocas otra cosa y por cuántas pantallas pasas. Después harás lo mismo con un diseño claro, para comparar.</p>
      {#if enDemo}
        <div class="ix__aviso">
          <p>Esto es una simulación. No se guarda nada.</p>
          <button type="button" class="boton boton--claro" onclick={salir}>Salir de la demostración</button>
        </div>
      {/if}
    </div>

    <div class="movil" role="group" aria-label="Simulación: app de música ficticia">
      <div class="movil__pantalla">
        <div class="movil__isla" aria-hidden="true"></div>

        {#key vista}
          {#if vista === 'inicio'}
            <div class="movil__cuerpo movil__vista movil__centro inicio">
              <p class="movil__paso">App de música · simulación</p>
              <p class="movil__grande">Cancela tu suscripción</p>
              <p class="movil__texto">Empieza en la pantalla de tu cuenta. El tiempo corre desde que tocas "Empezar".</p>
              <div class="movil__empuje">
                <button type="button" class="movil__btn" bind:this={empezar} onclick={() => arrancar('cuenta')}>Empezar</button>
              </div>
            </div>

          {:else if vista === 'cuenta'}
            <div class="movil__barra"><span></span><p class="movil__barra-titulo">Cuenta</p><span></span></div>
            <div class="movil__cuerpo movil__vista">
              <div class="perfil">
                <span class="perfil__avatar" aria-hidden="true">♪</span>
                <div><p class="movil__grande perfil__nombre" tabindex="-1" bind:this={titulo}>Tu cuenta</p><p class="movil__suave">Plan Premium · activo</p></div>
              </div>
              <div class="movil__grupo">
                <button type="button" class="movil__fila" onclick={() => otraCosa('Aquí no está. Sigue buscando.')}><span class="movil__fila-icono" style="background:#8E5BD9">●</span><span class="movil__fila-texto">Perfil</span><span class="movil__fila-flecha" aria-hidden="true">›</span></button>
                <button type="button" class="movil__fila" onclick={() => otraCosa('Aquí no está. Sigue buscando.')}><span class="movil__fila-icono" style="background:#D9483B">●</span><span class="movil__fila-texto">Notificaciones</span><span class="movil__fila-flecha" aria-hidden="true">›</span></button>
                <button type="button" class="movil__fila" onclick={() => otraCosa('Aquí no está. Sigue buscando.')}><span class="movil__fila-icono" style="background:#3B7DD9">●</span><span class="movil__fila-texto">Privacidad</span><span class="movil__fila-flecha" aria-hidden="true">›</span></button>
                <button type="button" class="movil__fila" onclick={() => ir('plan')}><span class="movil__fila-icono" style="background:#2E9E62">●</span><span class="movil__fila-texto">Plan y pagos</span><span class="movil__fila-flecha" aria-hidden="true">›</span></button>
              </div>
              <div class="movil__grupo">
                <button type="button" class="movil__fila" onclick={() => otraCosa('Aquí no está. Sigue buscando.')}><span class="movil__fila-icono" style="background:#6B6B70">?</span><span class="movil__fila-texto">Ayuda</span><span class="movil__fila-flecha" aria-hidden="true">›</span></button>
              </div>
              <p class="movil__estado" aria-live="polite">{pista}</p>
            </div>

          {:else if vista === 'plan'}
            <div class="movil__barra"><button type="button" class="movil__volver" aria-label="Volver a Cuenta" onclick={() => { otraCosa(); ir('cuenta'); }}>‹</button><p class="movil__barra-titulo">Plan y pagos</p><span></span></div>
            <div class="movil__cuerpo movil__vista">
              <div class="movil__tarjeta plan">
                <p class="movil__suave">Tu plan</p>
                <p class="movil__grande" tabindex="-1" bind:this={titulo}>Premium</p>
                <p class="movil__texto">Se renueva automáticamente cada mes. Música sin anuncios, descargas y listas ilimitadas.</p>
              </div>
              <button type="button" class="movil__btn" onclick={() => otraCosa('Suspender no cancela tu suscripción.')}>Suspender cuenta</button>
              <button type="button" class="movil__btn movil__btn--borde" onclick={() => otraCosa('Eso cambia tu plan, no lo cancela.')}>Cambiar de plan</button>
              <p class="movil__estado" aria-live="polite">{pista}</p>
              <div class="movil__empuje">
                <button type="button" class="movil__enlace" onclick={() => ir('aviso')}>Cancelar</button>
              </div>
            </div>

          {:else if vista === 'aviso'}
            <div class="movil__cuerpo movil__vista movil__centro">
              <span class="movil__alerta-icono" aria-hidden="true">!</span>
              <p class="movil__grande" tabindex="-1" bind:this={titulo}>¿Seguro que quieres irte?</p>
              <p class="movil__texto">Estás por cancelar tu cuenta Premium. Esto significa que perderás tu historial, tus listas guardadas, tus descargas y todo tu progreso. Tus recomendaciones dejarán de ser personales.</p>
              <p class="movil__estado" aria-live="polite">{pista}</p>
              <div class="movil__empuje">
                <button type="button" class="movil__btn" onclick={() => otraCosa('Así te quedas con el plan.')}>Quedarme con Premium</button>
                <button type="button" class="movil__btn movil__btn--gris" onclick={() => otraCosa('Suspender no cancela tu suscripción.')}>Mejor suspender mi cuenta</button>
                <button type="button" class="movil__enlace" onclick={() => terminar('cancelada')}>Sí, cancelar</button>
              </div>
            </div>

          {:else if vista === 'cancelada'}
            <div class="movil__cuerpo movil__vista movil__centro inicio">
              <span class="movil__alerta-icono ok" aria-hidden="true">✓</span>
              <p class="movil__grande" tabindex="-1" bind:this={titulo}>Tu suscripción se canceló</p>
              <p class="movil__texto">Ahora haz lo mismo con un diseño claro. El tiempo vuelve a empezar cuando tocas el botón.</p>
              <div class="movil__empuje">
                <button type="button" class="movil__btn" onclick={() => arrancar('claro-cuenta')}>Probar con un diseño claro</button>
              </div>
            </div>

          {:else if vista === 'claro-cuenta'}
            <div class="movil__barra"><span></span><p class="movil__barra-titulo">Plan y pagos</p><span></span></div>
            <div class="movil__cuerpo movil__vista">
              <p class="movil__paso">Ahora, con un diseño claro</p>
              <div class="movil__tarjeta plan">
                <p class="movil__suave">Tu plan</p>
                <p class="movil__grande" tabindex="-1" bind:this={titulo}>Premium</p>
                <p class="movil__texto">Se renueva automáticamente cada mes.</p>
              </div>
              <button type="button" class="movil__btn movil__btn--borde" onclick={() => otraCosa('Eso cambia tu plan, no lo cancela.')}>Cambiar de plan</button>
              <button type="button" class="movil__btn movil__btn--borde" onclick={() => ir('claro-confirma')}>Cancelar suscripción</button>
              <p class="movil__estado" aria-live="polite">{pista}</p>
            </div>

          {:else if vista === 'claro-confirma'}
            <div class="movil__cuerpo movil__vista movil__centro">
              <p class="movil__grande" tabindex="-1" bind:this={titulo}>¿Cancelar tu suscripción?</p>
              <p class="movil__texto">Tu plan sigue activo hasta el final de este mes. Después, no se te cobrará más.</p>
              <div class="movil__empuje">
                <button type="button" class="movil__btn movil__btn--rojo" onclick={() => terminar('fin')}>Sí, cancelar</button>
                <button type="button" class="movil__btn movil__btn--gris" onclick={() => { otraCosa(); ir('claro-cuenta'); }}>Volver</button>
              </div>
            </div>

          {:else}
            <div class="movil__barra"><span></span><p class="movil__barra-titulo">Tu resultado</p><span></span></div>
            <div class="movil__cuerpo movil__vista" aria-live="polite">
              <p class="movil__grande" tabindex="-1" bind:this={titulo}>Suscripción cancelada, dos veces</p>
              <div class="movil__tarjeta">
                <p class="movil__titulito">Con trucos</p>
                <p class="movil__texto">{seg(medidas[0].ms)} segundos · {nToques(medidas[0].toques)} · {nPantallas(medidas[0].pantallas)}</p>
              </div>
              <div class="movil__tarjeta">
                <p class="movil__titulito">Con un diseño claro</p>
                <p class="movil__texto">{seg(medidas[1].ms)} segundos · {nToques(medidas[1].toques)} · {nPantallas(medidas[1].pantallas)}</p>
              </div>
              <p class="movil__texto">La tarea era la misma. Lo que cambió fue el diseño: el botón escondido, el aviso de todo lo que perderías y las opciones grandes para quedarte.</p>
              <div class="movil__empuje">
                <button type="button" class="movil__btn movil__btn--gris" onclick={salir}>Volver a empezar</button>
              </div>
            </div>
          {/if}
        {/key}
      </div>
    </div>
  </div>
</div>

<style>
  .inicio { justify-content: center; }
  .ok { background: #E3F4EA; color: #1B7A4B; }
  .perfil { display: flex; align-items: center; gap: 12px; padding: 6px 2px; }
  .perfil__avatar { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; background: #5B3FD9; color: #fff; font-size: 24px; flex: none; }
  .perfil__nombre { font-size: 22px; margin: 0; }
  .plan { gap: 4px; }
  .plan :global(.movil__grande) { margin: 0; }
</style>
