export async function cosmosRequest(path: string, opts?: { method?: string; body?: unknown }) {
  const url = `${process.env.COSMOS_URL || "https://cosmos.ahente.pro"}${path}`;
  const init: RequestInit = {
    method: opts?.method || "GET",
    headers: {
      Authorization: `Bearer ${process.env.COSMOS_TOKEN || ""}`,
      "Content-Type": "application/json",
    },
  };
  if (opts?.body) init.body = JSON.stringify(opts.body);
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`Cosmos SDK error: ${res.status} ${res.statusText}`);
  return res.json();
}
