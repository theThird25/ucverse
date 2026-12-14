// Bound token lookup, network and response parsing together. Never replay a write.
export async function withRequestTimeout<T>(
  caller: AbortSignal | null | undefined,
  send: (signal: AbortSignal) => Promise<T>
): Promise<T> {
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (caller?.aborted) cancel();
  else caller?.addEventListener("abort", cancel, { once: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("The request timed out. Refresh to check the latest status before retrying."));
      cancel();
    }, 10000);
  });
  try {
    return await Promise.race([send(controller.signal), deadline]);
  } finally {
    clearTimeout(timer);
    caller?.removeEventListener("abort", cancel);
  }
}
