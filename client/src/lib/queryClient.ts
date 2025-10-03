import { QueryClient, QueryFunction } from "@tanstack/react-query";

// 1. DEFINE YOUR LIVE API BASE URL HERE
// **IMPORTANT**: If your API calls include the /api prefix, keep it here.
// e.g., if you fetch(['projects']), this should be 'https://venkey.onrender.com/api'
const LIVE_API_BASE_URL = 'https://venkey.onrender.com'; 

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  // 2. PREPEND THE BASE URL TO apiRequest calls (if not already a full URL)
  const fullUrl = url.startsWith('http') ? url : LIVE_API_BASE_URL + url;

  const res = await fetch(fullUrl, { // <--- MODIFIED FETCH CALL
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    // 3. PREPEND THE BASE URL TO TANSTACK QUERY calls
    // Assumes queryKey = ['api', 'projects'] or similar path components
    const apiUrl = `${LIVE_API_BASE_URL}/${queryKey.join("/") as string}`;

    const res = await fetch(apiUrl, { // <--- MODIFIED FETCH CALL
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
// ... (rest of the file remains the same)