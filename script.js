const API_URL = 'http://localhost:3000/optimize';

async function findRoutes() {
  const numAirports = document.getElementById('numAirports').value.trim();
  const matrixRaw   = document.getElementById('matrix').value.trim();
  const source      = document.getElementById('source').value.trim();
  const errorDiv    = document.getElementById('errorMsg');
  const resultsDiv  = document.getElementById('results');
  const resultList  = document.getElementById('resultList');
  const findBtn     = document.getElementById('findBtn');
  const btnText     = document.getElementById('btnText');
  const btnLoader   = document.getElementById('btnLoader');

  // --- Reset UI ---
  errorDiv.classList.add('hidden');
  errorDiv.textContent = '';
  resultsDiv.classList.add('hidden');
  resultList.innerHTML = '';

  // --- Validate inputs ---
  if (!numAirports || !matrixRaw || source === '') {
    showError('All fields are required. Please fill in every input.');
    return;
  }

  const n = parseInt(numAirports, 10);
  if (isNaN(n) || n < 2 || n > 10) {
    showError('Number of airports must be between 2 and 10.');
    return;
  }

  const src = parseInt(source, 10);
  if (isNaN(src) || src < 0 || src >= n) {
    showError(`Source airport must be between 0 and ${n - 1}.`);
    return;
  }

  // Validate matrix dimensions
  const rows = matrixRaw.split('\n').map(r => r.trim()).filter(r => r.length > 0);
  if (rows.length !== n) {
    showError(`Matrix must have exactly ${n} rows. You provided ${rows.length}.`);
    return;
  }
  for (let i = 0; i < rows.length; i++) {
    const cols = rows[i].split(/\s+/);
    if (cols.length !== n) {
      showError(`Row ${i + 1} must have exactly ${n} values. Found ${cols.length}.`);
      return;
    }
    for (const val of cols) {
      if (isNaN(Number(val)) || Number(val) < 0) {
        showError(`Invalid value "${val}" in row ${i + 1}. All costs must be non-negative numbers.`);
        return;
      }
    }
  }

  // --- Set loading state ---
  setLoading(true);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        numAirports: n,
        matrix: matrixRaw,
        source: src
      })
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || 'Server error. Please try again.');
      return;
    }

    // --- Render results ---
    document.getElementById('srcLabel').textContent = src;
    data.results.forEach(item => {
      const div = document.createElement('div');
      div.className = 'result-item';

      if (item.airport === src) div.classList.add('source-node');
      if (item.cost === 'Unreachable') div.classList.add('unreachable');

      div.innerHTML = `
        <span class="airport-label">
          <span class="dot"></span>
          Airport ${item.airport}
        </span>
        <span class="cost-badge">${item.cost === 'Unreachable' ? '∞ Unreachable' : 'Cost = ' + item.cost}</span>
      `;
      resultList.appendChild(div);
    });

    resultsDiv.classList.remove('hidden');

  } catch (err) {
    showError('Could not connect to the server. Make sure the backend is running on port 3000.');
  } finally {
    setLoading(false);
  }
}

function showError(msg) {
  const errorDiv = document.getElementById('errorMsg');
  errorDiv.textContent = msg;
  errorDiv.classList.remove('hidden');
}

function setLoading(isLoading) {
  const findBtn   = document.getElementById('findBtn');
  const btnText   = document.getElementById('btnText');
  const btnLoader = document.getElementById('btnLoader');

  findBtn.disabled = isLoading;
  if (isLoading) {
    btnText.textContent = 'Processing...';
    btnLoader.classList.remove('hidden');
  } else {
    btnText.textContent = 'Find Shortest Routes';
    btnLoader.classList.add('hidden');
  }
}
