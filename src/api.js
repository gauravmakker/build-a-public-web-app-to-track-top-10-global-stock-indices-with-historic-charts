export async function fetchIndices() {
  const response = await fetch('/api/indices');
  if (!response.ok) {
    throw new Error(`Dashboard request failed with HTTP ${response.status}`);
  }
  return response.json();
}
