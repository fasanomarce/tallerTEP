const REST_URL = '/api/samples';
const GRAPHQL_URL = '/graphql';

/** Mapeo bidireccional entre los valores del dominio (REST) y los enums GraphQL. */
const STATUS_TO_GQL = {
  Quarantined: 'QUARANTINED',
  Scanning: 'SCANNING',
  Cataloged: 'CATALOGED',
  Decommissioned: 'DECOMMISSIONED',
};

const SECTOR_TO_GQL = {
  'Cráter Norte': 'NORTH_CRATER',
  'Subsuelo Alpha': 'ALPHA_SUBSURFACE',
  'Zona Abisal': 'ABYSSAL_ZONE',
};

const PROPERTY_TO_GQL = {
  Radioactive: 'RADIOACTIVE',
  Organic: 'ORGANIC',
  Crystalline: 'CRYSTALLINE',
  Volatile: 'VOLATILE',
};

/**
 * Invierte un mapa clave-valor para traducir enums de GraphQL a valores del dominio.
 * @param {Record<string, string>} map Mapa original REST -> GraphQL.
 * @returns {Record<string, string>} Mapa inverso GraphQL -> REST.
 */
function invertMap(map) {
  return Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
}

const GQL_TO_STATUS = invertMap(STATUS_TO_GQL);
const GQL_TO_SECTOR = invertMap(SECTOR_TO_GQL);
const GQL_TO_PROPERTY = invertMap(PROPERTY_TO_GQL);

const state = { samples: [], filterText: '', editingId: null };

const els = {
  apiMode: document.getElementById('apiMode'),
  reloadBtn: document.getElementById('reloadBtn'),
  form: document.getElementById('sampleForm'),
  formTitle: document.getElementById('formTitle'),
  submitBtn: document.getElementById('submitBtn'),
  cancelEditBtn: document.getElementById('cancelEditBtn'),
  searchInput: document.getElementById('searchInput'),
  feedbackMsg: document.getElementById('feedbackMsg'),
  samplesList: document.getElementById('samplesList'),
  fields: {
    id: document.getElementById('sampleId'),
    title: document.getElementById('title'),
    description: document.getElementById('description'),
    status: document.getElementById('status'),
    collectedAt: document.getElementById('collectedAt'),
    sector: document.getElementById('sector'),
  },
};

/**
 * Muestra un mensaje de estado o error en la interfaz.
 * @param {string} message Texto a mostrar.
 * @param {boolean} [isError=false] Indica si el mensaje corresponde a un error.
 */
function setFeedback(message, isError = false) {
  els.feedbackMsg.textContent = message;
  els.feedbackMsg.style.color = isError ? 'var(--danger)' : 'var(--accent)';
}

/**
 * Obtiene la lista de propiedades detectadas seleccionadas en los checkboxes.
 * @returns {string[]} Lista de propiedades marcadas.
 */
function getSelectedProperties() {
  return Array.from(
    document.querySelectorAll('input[name="properties"]:checked'),
  ).map((checkbox) => checkbox.value);
}

/**
 * Marca en el formulario los checkboxes correspondientes a una muestra.
 * @param {string[]} properties Lista de propiedades de la muestra.
 */
function setSelectedProperties(properties) {
  const selected = new Set(Array.isArray(properties) ? properties : []);
  document.querySelectorAll('input[name="properties"]').forEach((checkbox) => {
    checkbox.checked = selected.has(checkbox.value);
  });
}

/**
 * Construye el payload normalizado del formulario en formato del dominio (REST).
 * @returns {object} Datos de la muestra listos para enviar.
 */
function getFormPayload() {
  return {
    title: els.fields.title.value.trim(),
    description: els.fields.description.value.trim(),
    status: els.fields.status.value,
    properties: getSelectedProperties(),
    collectedAt: els.fields.collectedAt.value.trim(),
    sector: els.fields.sector.value,
  };
}

/**
 * Convierte un payload del dominio al formato de enums en mayúsculas de GraphQL.
 * @param {object} payload Datos de muestra en formato REST.
 * @returns {object} Datos equivalentes para mutaciones GraphQL.
 */
function toGraphqlPayload(payload) {
  return {
    ...payload,
    status: STATUS_TO_GQL[payload.status] ?? payload.status,
    sector: SECTOR_TO_GQL[payload.sector] ?? payload.sector,
    properties: payload.properties.map((prop) => PROPERTY_TO_GQL[prop] ?? prop),
  };
}

/**
 * Normaliza una muestra devuelta por GraphQL a los valores legibles del dominio.
 * @param {object} sample Muestra con enums GraphQL.
 * @returns {object} Muestra con valores de estado, sector y propiedades del dominio.
 */
function fromGraphqlSample(sample) {
  return {
    ...sample,
    status: GQL_TO_STATUS[sample.status] ?? sample.status,
    sector: GQL_TO_SECTOR[sample.sector] ?? sample.sector,
    properties: Array.isArray(sample.properties)
      ? sample.properties.map((prop) => GQL_TO_PROPERTY[prop] ?? prop)
      : [],
  };
}

/** Restablece el formulario al modo de creación de una nueva muestra. */
function resetForm() {
  state.editingId = null;
  els.form.reset();
  els.fields.id.value = '';
  els.fields.collectedAt.value = new Date().toISOString();
  setSelectedProperties([]);
  els.formTitle.textContent = 'Nueva muestra';
  els.submitBtn.textContent = 'Guardar muestra';
  els.cancelEditBtn.classList.add('hidden');
}

/**
 * Carga una muestra existente en el formulario para editarla.
 * @param {object} sample Muestra seleccionada.
 */
function startEdit(sample) {
  state.editingId = sample.id;
  els.fields.id.value = sample.id ?? '';
  els.fields.title.value = sample.title ?? '';
  els.fields.description.value = sample.description ?? '';
  els.fields.status.value = sample.status ?? 'Quarantined';
  setSelectedProperties(sample.properties);
  els.fields.collectedAt.value = sample.collectedAt ?? '';
  els.fields.sector.value = sample.sector ?? 'Cráter Norte';
  els.formTitle.textContent = `Editar muestra #${sample.id}`;
  els.submitBtn.textContent = 'Actualizar muestra';
  els.cancelEditBtn.classList.remove('hidden');
}

/**
 * Extrae el mensaje descriptivo de una respuesta de error REST.
 * @param {Response} res Respuesta HTTP fallida.
 * @param {string} fallback Mensaje por defecto si el cuerpo no contiene detalle.
 * @returns {Promise<string>} Mensaje legible del error.
 */
async function extractRestError(res, fallback) {
  try {
    const body = await res.json();
    if (Array.isArray(body?.message)) {
      return body.message.join(' · ');
    }
    if (typeof body?.message === 'string') {
      return body.message;
    }
  } catch {
    // Si el cuerpo no es JSON se usa el mensaje por defecto.
  }
  return `${fallback} (${res.status})`;
}

/**
 * Ejecuta una consulta o mutación contra el endpoint GraphQL.
 * @param {string} query Documento GraphQL.
 * @param {object} [variables={}] Variables de la operación.
 * @returns {Promise<object>} Objeto `data` retornado por GraphQL.
 */
async function graphqlRequest(query, variables = {}) {
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors?.length) {
    throw new Error(json.errors?.[0]?.message || `HTTP ${res.status}`);
  }
  return json.data;
}

/** Consulta todas las muestras usando el protocolo seleccionado (REST o GraphQL). */
async function fetchSamples() {
  if (els.apiMode.value === 'graphql') {
    const data = await graphqlRequest(`
      query { samples { id title description status properties collectedAt sector } }
    `);
    return (data.samples ?? []).map(fromGraphqlSample);
  }
  const res = await fetch(REST_URL);
  if (!res.ok) {
    throw new Error(await extractRestError(res, 'Error REST'));
  }
  return res.json();
}

/**
 * Crea una nueva muestra usando REST o GraphQL según el selector activo.
 * @param {object} payload Datos validados de la muestra.
 */
async function createSample(payload) {
  if (els.apiMode.value === 'graphql') {
    await graphqlRequest(
      `mutation CreateSample($input: CreateSampleInput!) { createSample(input: $input) { id } }`,
      { input: toGraphqlPayload(payload) },
    );
    return;
  }
  const res = await fetch(REST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractRestError(res, 'No se pudo crear'));
  }
}

/**
 * Actualiza una muestra existente usando REST o GraphQL según el selector activo.
 * @param {string} id Identificador de la muestra.
 * @param {object} payload Campos actualizados de la muestra.
 */
async function updateSample(id, payload) {
  if (els.apiMode.value === 'graphql') {
    await graphqlRequest(
      `mutation UpdateSample($input: UpdateSampleInput!) { updateSample(input: $input) { id } }`,
      { input: { id, ...toGraphqlPayload(payload) } },
    );
    return;
  }
  const res = await fetch(`${REST_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await extractRestError(res, 'No se pudo actualizar'));
  }
}

/**
 * Elimina una muestra usando REST o GraphQL según el selector activo.
 * @param {string} id Identificador de la muestra a eliminar.
 */
async function deleteSample(id) {
  if (els.apiMode.value === 'graphql') {
    await graphqlRequest(
      `mutation DeleteSample($id: ID!) { deleteSample(id: $id) { id } }`,
      { id },
    );
    return;
  }
  const res = await fetch(`${REST_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    throw new Error(await extractRestError(res, 'No se pudo eliminar'));
  }
}

/** Renderiza las tarjetas de muestras filtradas por el texto de búsqueda. */
function renderSamples() {
  const q = state.filterText.toLowerCase();
  const filtered = state.samples.filter((s) =>
    [s.title, s.description, s.status, s.sector, ...(s.properties ?? [])]
      .filter(Boolean)
      .some((val) => String(val).toLowerCase().includes(q)),
  );

  els.samplesList.innerHTML = '';
  if (!filtered.length) {
    els.samplesList.innerHTML = '<p class="sample-meta">No hay muestras para mostrar.</p>';
    return;
  }

  for (const sample of filtered) {
    const card = document.createElement('article');
    card.className = 'sample-item';

    const title = document.createElement('strong');
    title.textContent = sample.title;

    const desc = document.createElement('p');
    desc.textContent = sample.description;

    const meta = document.createElement('div');
    meta.className = 'sample-meta';
    meta.textContent = `Sector: ${sample.sector} · Estado: ${sample.status} · Fecha: ${sample.collectedAt}`;

    const props = document.createElement('div');
    props.className = 'sample-meta';
    const propList = Array.isArray(sample.properties) && sample.properties.length
      ? sample.properties.join(', ')
      : 'Ninguna';
    props.textContent = `Propiedades: ${propList}`;

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'secondary';
    editBtn.textContent = 'Editar';
    editBtn.addEventListener('click', () => startEdit(sample));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'danger';
    delBtn.textContent = 'Eliminar';
    delBtn.addEventListener('click', async () => {
      try {
        await deleteSample(sample.id);
        setFeedback('Muestra eliminada.');
        await loadAndRender();
      } catch (err) {
        setFeedback(err.message, true);
      }
    });

    actions.append(editBtn, delBtn);
    card.append(title, desc, meta, props, actions);
    els.samplesList.appendChild(card);
  }
}

/** Recarga la lista de muestras desde la API activa y actualiza el DOM. */
async function loadAndRender() {
  try {
    setFeedback('Cargando muestras...');
    state.samples = await fetchSamples();
    renderSamples();
    setFeedback(`Listo (${state.samples.length} muestras).`);
  } catch (err) {
    setFeedback(`Error al cargar: ${err.message}`, true);
  }
}

els.form.addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const payload = getFormPayload();
    if (state.editingId) {
      await updateSample(state.editingId, payload);
      setFeedback('Muestra actualizada.');
    } else {
      await createSample(payload);
      setFeedback('Muestra creada.');
    }
    resetForm();
    await loadAndRender();
  } catch (err) {
    setFeedback(err.message, true);
  }
});

els.cancelEditBtn.addEventListener('click', resetForm);
els.searchInput.addEventListener('input', (e) => {
  state.filterText = e.target.value;
  renderSamples();
});
els.reloadBtn.addEventListener('click', loadAndRender);
els.apiMode.addEventListener('change', loadAndRender);

resetForm();
loadAndRender();
