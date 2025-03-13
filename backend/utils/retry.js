/**
 * Calls `task` until it resolves, at most `attempts` times, waiting longer
 * after each failure (delay, 2 × delay, 4 × delay…, capped at maxDelayMs).
 * Rejects with the last error.
 * @template T
 * @param {() => Promise<T>} task
 * @param {{ attempts?: number, delayMs?: number, maxDelayMs?: number, onRetry?: (error: unknown, attempt: number, waitMs: number) => void }} [options]
 * @returns {Promise<T>}
 */
const retry = async (task, { attempts = 5, delayMs = 500, maxDelayMs = 5000, onRetry = () => {} } = {}) => {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      if (attempt >= attempts) throw error;
      const waitMs = Math.min(delayMs * 2 ** (attempt - 1), maxDelayMs);
      onRetry(error, attempt, waitMs);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
    }
  }
};

module.exports = retry;
