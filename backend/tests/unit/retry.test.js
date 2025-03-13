const retry = require("../../utils/retry");

describe("retry", () => {
  it("returns as soon as the task succeeds", async () => {
    const task = jest.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce("up");
    const onRetry = jest.fn();
    await expect(retry(task, { delayMs: 1, onRetry })).resolves.toBe("up");
    expect(task).toHaveBeenCalledTimes(2);
    expect(onRetry).toHaveBeenCalledWith(expect.any(Error), 1, 1);
  });

  it("waits longer after each failure, up to the cap", async () => {
    const waits = [];
    const task = jest.fn().mockRejectedValue(new Error("down"));
    await expect(
      retry(task, { attempts: 5, delayMs: 1, maxDelayMs: 4, onRetry: (e, n, wait) => waits.push(wait) }),
    ).rejects.toThrow("down");
    expect(task).toHaveBeenCalledTimes(5);
    expect(waits).toEqual([1, 2, 4, 4]);
  });
});
