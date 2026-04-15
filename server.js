const express    = require('express');
const bodyParser = require('body-parser');
const { spawn }  = require('child_process');
const path       = require('path');
const fs         = require('fs');
const { exec }   = require('child_process');

const app  = express();
const PORT = 3000;

// ── Paths ────────────────────────────────────────────────────────────────────
const C_SRC    = path.join(__dirname, '..', 'c-program', 'dijkstra.c');
const C_BIN    = path.join(__dirname, '..', 'c-program', 'dijkstra');      // Linux/Mac
const C_BIN_WIN = path.join(__dirname, '..', 'c-program', 'dijkstra.exe'); // Windows

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(bodyParser.json());

// Serve the frontend statically (optional convenience)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// CORS – allow the frontend (file:// or any local origin) to call the API
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ── Compile helper ────────────────────────────────────────────────────────────
function compileCProgram(callback) {
  const outFlag = process.platform === 'win32' ? `-o "${C_BIN_WIN}"` : `-o "${C_BIN}"`;
  const cmd     = `gcc "${C_SRC}" ${outFlag}`;

  exec(cmd, (err, stdout, stderr) => {
    if (err) {
      return callback(new Error(`Compilation failed: ${stderr || err.message}`));
    }
    callback(null);
  });
}

// ── Binary path helper ────────────────────────────────────────────────────────
function getBinaryPath() {
  return process.platform === 'win32' ? C_BIN_WIN : C_BIN;
}

function binaryExists() {
  return fs.existsSync(getBinaryPath());
}

// ── POST /optimize ────────────────────────────────────────────────────────────
app.post('/optimize', (req, res) => {
  const { numAirports, matrix, source } = req.body;

  // ── Server-side validation ──────────────────────────────────────────────────
  if (numAirports === undefined || matrix === undefined || source === undefined) {
    return res.status(400).json({ error: 'Missing required fields: numAirports, matrix, source.' });
  }

  const n   = parseInt(numAirports, 10);
  const src = parseInt(source, 10);

  if (isNaN(n) || n < 2 || n > 10) {
    return res.status(400).json({ error: 'numAirports must be an integer between 2 and 10.' });
  }
  if (isNaN(src) || src < 0 || src >= n) {
    return res.status(400).json({ error: `source must be between 0 and ${n - 1}.` });
  }

  // Parse and validate matrix
  const rows = String(matrix).split('\n').map(r => r.trim()).filter(r => r.length > 0);
  if (rows.length !== n) {
    return res.status(400).json({ error: `Matrix must have ${n} rows, got ${rows.length}.` });
  }

  const flatValues = [];
  for (let i = 0; i < rows.length; i++) {
    const cols = rows[i].split(/\s+/);
    if (cols.length !== n) {
      return res.status(400).json({ error: `Row ${i + 1} must have ${n} values, got ${cols.length}.` });
    }
    for (const v of cols) {
      const num = Number(v);
      if (isNaN(num) || num < 0) {
        return res.status(400).json({ error: `Invalid value "${v}" in row ${i + 1}.` });
      }
      flatValues.push(num);
    }
  }

  // Build stdin string: n, then matrix values, then source
  const stdinData = [n, ...flatValues, src].join('\n') + '\n';

  // ── Run (compile if needed, then execute) ───────────────────────────────────
  function runBinary() {
    const binPath = getBinaryPath();
    const child   = spawn(binPath, [], { stdio: ['pipe', 'pipe', 'pipe'] });

    let stdout = '';
    let stderr = '';

    child.stdout.on('data', chunk => { stdout += chunk.toString(); });
    child.stderr.on('data', chunk => { stderr += chunk.toString(); });

    child.on('error', err => {
      return res.status(500).json({ error: `Failed to start C program: ${err.message}` });
    });

    child.on('close', code => {
      if (code !== 0) {
        return res.status(500).json({ error: `C program exited with code ${code}. ${stderr}` });
      }

      // Parse output lines: "Airport X -> Cost = Y"
      const lines   = stdout.trim().split('\n');
      const results = [];

      for (const line of lines) {
        const match = line.match(/Airport\s+(\d+)\s*->\s*Cost\s*=\s*(.+)/i);
        if (match) {
          results.push({
            airport: parseInt(match[1], 10),
            cost: match[2].trim() === 'Unreachable' ? 'Unreachable' : parseInt(match[2].trim(), 10)
          });
        }
      }

      if (results.length === 0) {
        return res.status(500).json({ error: 'Could not parse output from C program.', raw: stdout });
      }

      return res.json({ results });
    });

    // Send input to C program via stdin
    child.stdin.write(stdinData);
    child.stdin.end();
  }

  // Compile first if binary is missing, then run
  if (!binaryExists()) {
    compileCProgram(err => {
      if (err) return res.status(500).json({ error: err.message });
      runBinary();
    });
  } else {
    runBinary();
  }
});

// ── Start server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✈️  Airline Route Optimization server running at http://localhost:${PORT}`);
  console.log(`   Frontend: http://localhost:${PORT}/index.html`);
  console.log(`   API:      POST http://localhost:${PORT}/optimize`);

  // Pre-compile the C program on startup
  if (!binaryExists()) {
    console.log('   Compiling C program...');
    compileCProgram(err => {
      if (err) console.error('   ⚠️  Compilation error:', err.message);
      else     console.log('   ✅ C program compiled successfully.');
    });
  } else {
    console.log('   ✅ C binary already exists, skipping compilation.');
  }
});
