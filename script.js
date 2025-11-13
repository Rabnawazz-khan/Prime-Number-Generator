// script.js
// Prime Number Generator: Sieve for "up to N", trial division for "first N primes".

const numberInput = document.getElementById('numberInput');
const generateBtn = document.getElementById('generateBtn');
const clearBtn = document.getElementById('clearBtn');
const resultsEl = document.getElementById('results');
const statusEl = document.getElementById('status');
const timeEl = document.getElementById('time');
const countEl = document.getElementById('count');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');

function setStatus(text){
  statusEl.textContent = text;
}

function formatList(arr){
  return arr.join(', ');
}

// Sieve of Eratosthenes: returns array of primes <= n
function sievePrimesUpTo(n){
  if (n < 2) return [];
  const sieve = new Uint8Array(n + 1); // 0 = prime candidate, 1 = composite
  const primes = [];
  const limit = Math.floor(Math.sqrt(n));
  for (let p = 2; p <= limit; p++) {
    if (sieve[p]) continue;
    for (let multiple = p * p; multiple <= n; multiple += p) {
      sieve[multiple] = 1;
    }
  }
  for (let i = 2; i <= n; i++) if (!sieve[i]) primes.push(i);
  return primes;
}

// optimized isPrime (trial division up to sqrt)
function isPrime(num){
  if (num <= 1) return false;
  if (num <= 3) return true;
  if (num % 2 === 0 || num % 3 === 0) return false;
  for (let i = 5; i * i <= num; i += 6) {
    if (num % i === 0 || num % (i + 2) === 0) return false;
  }
  return true;
}

// Generate first n primes (simple approach: test numbers)
function generateFirstNPrimes(n){
  const primes = [];
  if (n <= 0) return primes;
  let candidate = 2;
  while (primes.length < n) {
    if (isPrime(candidate)) primes.push(candidate);
    candidate++;
  }
  return primes;
}

// Utilities
function showResults(arr, duration){
  resultsEl.textContent = arr.length ? formatList(arr) : '(no primes)';
  countEl.textContent = `Count: ${arr.length}`;
  timeEl.textContent = `Time: ${duration.toFixed(3)} ms`;
}

function clearResults(){
  resultsEl.textContent = '';
  countEl.textContent = '';
  timeEl.textContent = '';
  setStatus('Ready');
}

// Event handlers
generateBtn.addEventListener('click', () => {
  const val = Number(numberInput.value);
  if (!Number.isFinite(val) || val < 1) {
    alert('Please enter a valid positive integer.');
    return;
  }

  const mode = document.querySelector('input[name="mode"]:checked').value;
  setStatus('Generating...');
  resultsEl.textContent = 'Working...';
  resultsEl.scrollTop = 0;

  // run synchronous algorithm but measure time
  const t0 = performance.now();
  let primes = [];
  if (mode === 'upto') {
    // primes <= N
    primes = sievePrimesUpTo(Math.floor(val));
  } else {
    // first N primes
    primes = generateFirstNPrimes(Math.floor(val));
  }
  const t1 = performance.now();
  const duration = t1 - t0;

  showResults(primes, duration);
  setStatus('Done');
});

clearBtn.addEventListener('click', () => {
  numberInput.value = '';
  clearResults();
});

// Copy results to clipboard
copyBtn.addEventListener('click', async () => {
  const text = resultsEl.textContent.trim();
  if (!text) return alert('No results to copy.');
  try {
    await navigator.clipboard.writeText(text);
    setStatus('Copied to clipboard');
    setTimeout(() => setStatus('Ready'), 1200);
  } catch (err) {
    alert('Copy failed: ' + err);
  }
});

// Download as .txt
downloadBtn.addEventListener('click', () => {
  const text = resultsEl.textContent.trim();
  if (!text) return alert('No results to download.');
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'primes.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  setStatus('Downloaded');
  setTimeout(() => setStatus('Ready'), 1200);
});

// allow Enter key to generate
numberInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') generateBtn.click();
});
