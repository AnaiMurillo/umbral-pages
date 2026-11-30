<script lang="ts">
  // Interacción 1 · Tu predicción contra la realidad (Artículo 01, escena 2; también
  // en el bloque "Pruébalo en 30 segundos" del Inicio).
  // Pasos dentro de una app ficticia: servicio (y precio, opcional) → cuántas veces
  // crees que lo usarás este mes → cuántas lo usaste el mes pasado → tu brecha,
  // explicada en palabras y junto a la del estudio (9,5 esperadas, 4,2 reales).
  // Todo ocurre en el navegador: no se guarda ni se envía nada.
  import { tick } from 'svelte';
  import './movil.css';

  const ESTUDIO = { esperadas: 9.5, reales: 4.2 };
  const MAX = 31;
  const servicios = ['Música', 'Video', 'Gimnasio', 'Juegos', 'Noticias', 'Otro'];

  let paso = $state(1);
  let servicio = $state('');
  let precio = $state('');
  let crees = $state(8);
  let usaste = $state(3);
  let titulo: HTMLElement | undefined = $state();

  const num = (v: number, d = 1) => v.toLocaleString('es-CO', { maximumFractionDigits: d });
  const dinero = (v: number) => v.toLocaleString('es-CO', { maximumFractionDigits: v < 100 ? 2 : 0 });
  const veces = (n: number) => `${num(n)} ${n === 1 ? 'vez' : 'veces'}`;
  const nombre = $derived(servicio && servicio !== 'Otro' ? `tu servicio de ${servicio.toLowerCase()}` : 'ese servicio');
  const brecha = $derived(crees - usaste);
  const monto = $derived(Number(String(precio).replace(/[^\d.,]/g, '').replace(',', '.')) || 0);
  const ancho = (v: number) => `${Math.min(100, (v / Math.max(crees, usaste, 10)) * 100)}%`;
  const anchoEstudio = (v: number) => `${(v / 10) * 100}%`;

  async function ir(n: number) {
    paso = n;
    await tick();
    titulo?.focus();
  }
  const cambiar = (que: 'crees' | 'usaste', d: number) => {
    if (que === 'crees') crees = Math.max(0, Math.min(MAX, crees + d));
    else usaste = Math.max(0, Math.min(MAX, usaste + d));
  };
</script>

<div class="ix">
  <div class="ix__rejilla">
    <div class="ix__texto">
      <p class="ix__etiqueta etiqueta">Interacción 1 · Tu predicción contra la realidad</p>
      <p class="ix__instruccion">Elige un servicio que pagas. Di cuántas veces crees que lo usarás este mes y cuántas lo usaste el mes pasado. Verás tu brecha junto a la del estudio. Todo ocurre en tu navegador; no se guarda nada.</p>
    </div>

    <div class="movil" role="group" aria-label="Simulación: app de suscripciones">
      <div class="movil__pantalla">
        <div class="movil__isla" aria-hidden="true"></div>
        <div class="movil__barra">
          {#if paso > 1 && paso < 4}
            <button type="button" class="movil__volver" aria-label="Volver al paso anterior" onclick={() => ir(paso - 1)}>‹</button>
          {:else}<span></span>{/if}
          <p class="movil__barra-titulo">Mis suscripciones</p>
          <span></span>
        </div>

        {#key paso}
          <div class="movil__cuerpo movil__vista">
            {#if paso === 1}
              <p class="movil__paso">Paso 1 de 3</p>
              <p class="movil__grande" tabindex="-1" bind:this={titulo}>¿Qué servicio pagas?</p>
              <div class="movil__chips" role="group" aria-label="Tipo de servicio">
                {#each servicios as s}
                  <button type="button" class="movil__chip" aria-pressed={servicio === s} onclick={() => (servicio = s)}>{s}</button>
                {/each}
              </div>
              <label class="movil__campo">
                <span>¿Cuánto pagas al mes? (opcional, en tu moneda)</span>
                <input class="movil__entrada" type="text" inputmode="decimal" autocomplete="off" maxlength="10" bind:value={precio} />
              </label>
              <div class="movil__empuje">
                <button type="button" class="movil__btn" onclick={() => ir(2)}>Siguiente</button>
              </div>

            {:else if paso === 2}
              <p class="movil__paso">Paso 2 de 3 · Tu predicción</p>
              <p class="movil__grande" tabindex="-1" bind:this={titulo} id="p-crees">¿Cuántas veces crees que usarás {nombre} este mes?</p>
              <div class="movil__contador">
                <button type="button" aria-label="Una vez menos" onclick={() => cambiar('crees', -1)}>−</button>
                <output aria-live="polite" for="r-crees">{crees}</output>
                <button type="button" aria-label="Una vez más" onclick={() => cambiar('crees', 1)}>+</button>
              </div>
              <input id="r-crees" class="movil__deslizador" type="range" min="0" max={MAX} bind:value={crees} aria-labelledby="p-crees" />
              <div class="movil__empuje">
                <button type="button" class="movil__btn" onclick={() => ir(3)}>Siguiente</button>
              </div>

            {:else if paso === 3}
              <p class="movil__paso">Paso 3 de 3 · Tu realidad</p>
              <p class="movil__grande" tabindex="-1" bind:this={titulo} id="p-usaste">¿Y cuántas veces lo usaste el mes pasado?</p>
              <p class="movil__suave">Si no lo recuerdas exacto, calcula lo más cerca que puedas.</p>
              <div class="movil__contador">
                <button type="button" aria-label="Una vez menos" onclick={() => cambiar('usaste', -1)}>−</button>
                <output aria-live="polite" for="r-usaste">{usaste}</output>
                <button type="button" aria-label="Una vez más" onclick={() => cambiar('usaste', 1)}>+</button>
              </div>
              <input id="r-usaste" class="movil__deslizador" type="range" min="0" max={MAX} bind:value={usaste} aria-labelledby="p-usaste" />
              <div class="movil__empuje">
                <button type="button" class="movil__btn" onclick={() => ir(4)}>Ver mi brecha</button>
              </div>

            {:else}
              <div aria-live="polite" class="resultado">
                <p class="movil__paso">Tu resultado</p>
                {#if brecha > 0}
                  <p class="movil__grande" tabindex="-1" bind:this={titulo}>Tu brecha: {veces(brecha)}</p>
                  <p class="movil__texto">Crees que usarás {nombre} {veces(crees)} este mes, pero el mes pasado lo usaste {veces(usaste)}. Esa diferencia entre lo que esperas y lo que haces es tu brecha.</p>
                {:else}
                  <p class="movil__grande" tabindex="-1" bind:this={titulo}>Sin brecha</p>
                  <p class="movil__texto">Crees que usarás {nombre} {veces(crees)} y el mes pasado lo usaste {veces(usaste)}. Aquí tu predicción se cumple: no esperas más de lo que haces.</p>
                {/if}

                <div class="movil__tarjeta">
                  <p class="movil__titulito">Tú</p>
                  <div class="movil__barras" aria-hidden="true">
                    <div class="movil__barra-fila"><span>Crees que lo usarás</span><span class="movil__pista"><span class="movil__relleno" style="width: {ancho(crees)}"></span></span><span class="movil__valor">{crees}</span></div>
                    <div class="movil__barra-fila"><span>Lo usaste</span><span class="movil__pista"><span class="movil__relleno movil__relleno--real" style="width: {ancho(usaste)}"></span></span><span class="movil__valor">{usaste}</span></div>
                  </div>
                  {#if monto > 0 && crees > 0}
                    <p class="movil__texto">Pagas {dinero(monto)} al mes. Si lo usaras {veces(crees)}, cada uso te costaría {dinero(monto / crees)}.{' '}{#if usaste > 0}Con tu uso real, cada uso te cuesta {dinero(monto / usaste)}.{:else}Con tu uso real, pagaste el mes completo sin usarlo.{/if}</p>
                  {/if}
                </div>

                <div class="movil__tarjeta">
                  <p class="movil__titulito">En el estudio de los gimnasios</p>
                  <div class="movil__barras" aria-hidden="true">
                    <div class="movil__barra-fila"><span>Creían que irían</span><span class="movil__pista"><span class="movil__relleno" style="width: {anchoEstudio(ESTUDIO.esperadas)}"></span></span><span class="movil__valor">9,5</span></div>
                    <div class="movil__barra-fila"><span>Fueron</span><span class="movil__pista"><span class="movil__relleno movil__relleno--real" style="width: {anchoEstudio(ESTUDIO.reales)}"></span></span><span class="movil__valor">4,2</span></div>
                  </div>
                  <p class="movil__texto">Las personas creían que irían 9,5 veces al mes y fueron 4,2: menos de la mitad. Tienen decimales porque son promedios de muchas personas.</p>
                </div>

                <div class="movil__tarjeta">
                  <p class="movil__titulito">¿Para qué sirve saberlo?</p>
                  <p class="movil__texto">Cuando pagamos por lo que creemos que haremos, y no por lo que hacemos, cada uso nos sale más caro de lo que calculamos. En el estudio, por eso la cuota mensual terminó costando más que pagar entrada por entrada.</p>
                </div>

                <button type="button" class="movil__btn movil__btn--gris" onclick={() => ir(1)}>Volver a empezar</button>
              </div>
            {/if}
          </div>
        {/key}
      </div>
    </div>
  </div>
</div>

<style>
  .resultado { display: grid; gap: 12px; }
</style>
