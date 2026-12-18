const REST_URL = '/api/samples';
const GRAPHQL_URL = '/graphql';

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
    properties: document.getElementById('properties'),
    collectedAt: document.getElementById('collectedAt'),
    sector: document.getElementById('sector'),
  },
};

function setFeedback(message, isError = false) {
  els.feedbackMsg.textContent = message;
  els.feedbackMsg.style.color = isError ? 'var(--danger)' : 'var(--accent)';
}

function getFormPayload() {
  return {
    title: els.fields.title.value.trim(),
    description: els.fields.description.value.trim(),
    status: els.fields.status.value.trim(),
    properties: els.fields.properties.value.trim(),
    collectedAt: els.fields.collectedAt.value.trim(),
    sector: els.fields.sector.value.trim(),
  };
}

function resetForm() {
  state.editingId = null;
  els.form.reset();
  els.fields.id.value = '';
  els.fields.collectedAt.value = new Date().toISOString();
  els.formTitle.textContent = 'Nueva muestra';
  els.submitBtn.textContent = 'Guardar muestra';
  els.cancelEditBtn.classList.add('hidden');
}

function startEdit(sample) {
  state.editingId = sample.id;
  els.fields.id.value = sample.id ?? '';
  els.fields.title.value = sample.title ?? '';
  els.fields.description.value = sample.description ?? '';
  els.fields.status.value = sample.status ?? '';
  els.fields.properties.value =
    typeof sample.properties === 'string'
      ? sample.properties
      : JSON.stringify(sample.properties ?? '');
  els.fields.collectedAt.value = sample.collectedAt ?? '';
  els.fields.sector.value = sample.sector ?? '';
  els.formTitle.textContent = `Editar muestra #${sample.id}`;
  els.submitBtn.textContent = 'Actualizar muestra';
  els.cancelEditBtn.classList.remove('hidden');
}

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

async function fetchSamples() {
  if (els.apiMode.value === 'graphql') {
    const data = await graphqlRequest(`
      query { samples { id title description status properties collectedAt sector } }
    `);
    return data.samples ?? [];
  }
  const res = await fetch(REST_URL);
  if (!res.ok) throw new Error(`Error REST (${res.status})`);
  return res.json();
}

async function createSample(payload) {
  if (els.apiMode.value === 'graphql') {
    await graphqlRequest(
      `mutation CreateSample($input: CreateSampleInput!) { createSample(createSampleInput: $input) { id } }`,
      { input: payload },
    );
    return;
  }
  const res = await fetch(REST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`No se pudo crear (${res.status})`);
}

async function updateSample(id, payload) {
  if (els.apiMode.value === 'graphql') {
    await graphqlRequest(
      `mutation UpdateSample($input: UpdateSampleInput!) { updateSample(updateSampleInput: $input) { id } }`,
      { input: { id, ...payload } },
    );
    return;
  }
  const res = await fetch(`${REST_URL}/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`No se pudo actualizar (${res.status})`);
}

async function deleteSample(id) {
  if (els.apiMode.value === 'graphql') {
    await graphqlRequest(`mutation RemoveSample($id: ID!) { removeSample(id: $id) }`, { id });
    return;
  }
  const res = await fetch(`${REST_URL}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error(`No se pudo eliminar (${res.status})`);
}

function renderSamples() {
  const q = state.filterText.toLowerCase();
  const filtered = state.samples.filter((s) =>
    [s.title, s.description, s.status, s.sector]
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
    props.textContent = `Propiedades: ${
      typeof sample.properties === 'string'
        ? sample.properties
        : JSON.stringify(sample.properties ?? {})
    }`;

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