<script lang="ts">
  // Interacción 3 · Mi plan de salida (Artículo 01, escena 5).
  // Una lista de recordatorios en el celular: cinco casillas y "Copiar mi lista".
  // No se guarda nada.
  import './movil.css';

  const pasos = ['Miro mi uso real', 'Reviso mi extracto', 'Decido hoy', 'Cancelo hoy', 'Guardo la constancia'];
  let marcados = $state(pasos.map(() => false));
  let estado = $state('');
  const hechos = $derived(marcados.filter(Boolean).length);

  async function copiar() {
    const texto = ['Mi plan de salida', ...pasos.map((p, i) => `${marcados[i] ? '☑' : '☐'} ${p}`)].join('\n');
    try {
      await navigator.clipboard.writeText(texto);
      estado = 'Lista copiada.';
    } catch {
      estado = 'No se pudo copiar. Selecciona el texto y cópialo.';
    }
  }
</script>

<div class="ix">
  <div class="ix__rejilla">
    <div class="ix__texto">
      <p class="ix__etiqueta etiqueta">Interacción 3 · Mi plan de salida</p>
      <p class="ix__instruccion">Marca lo que vas a hacer y copia tu lista para tenerla a mano. No se guarda nada.</p>
    </div>

    <div class="movil" role="group" aria-label="Lista de recordatorios">
      <div class="movil__pantalla">
        <div class="movil__isla" aria-hidden="true"></div>
        <div class="movil__barra"><span></span><p class="movil__barra-titulo">Recordatorios</p><span></span></div>
        <div class="movil__cuerpo">
          <p class="movil__grande titulo">Mi plan de salida</p>
          <p class="movil__suave">{hechos} de {pasos.length} pasos marcados</p>
          <fieldset class="movil__grupo lista">
            <legend class="visualmente-oculto">Mi plan de salida</legend>
            {#each pasos as paso, i}
              <label class="movil__check"><input type="checkbox" bind:checked={marcados[i]} /> <span>{paso}</span></label>
            {/each}
          </fieldset>
          <div class="movil__empuje">
            <button type="button" class="movil__btn" onclick={copiar}>Copiar mi lista</button>
            <p class="movil__estado" role="status" aria-live="polite">{estado}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>

<style>
  .titulo { color: #C4271C; }
  .lista { border: 0; margin: 0; padding: 0; min-inline-size: 0; }
</style>
