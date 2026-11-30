import { RND_API_ENDPOINT } from '../constants';
import { isCurrentInterests } from '../validation';

export async function fetchCurrentInterests(
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<string[]> {
  signal.throwIfAborted();
  const response = await fetcher(RND_API_ENDPOINT, { signal });
  if (!response.ok) throw new Error(`Current interests request failed: ${response.status}`);
  const payload: unknown = await response.json();
  signal.throwIfAborted();
  if (!isCurrentInterests(payload)) {
    throw new Error('Invalid current interests response');
  }
  return payload;
}
