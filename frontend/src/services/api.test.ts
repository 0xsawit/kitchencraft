import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, api, apiRequest, getErrorMessage } from "./api";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("api service", () => {
  it("parses JSON response and sends credentials", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const data = await api.get<{ ok: boolean }>("/health");

    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(init?.credentials).toBe("include");
  });

  it("serializes plain object bodies as JSON", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ created: true }), {
        status: 201,
        headers: { "content-type": "application/json" },
      }),
    );

    await api.post("/recipes", { title: "Nasi Goreng" });

    const [, init] = fetchMock.mock.calls[0];
    expect(init?.method).toBe("POST");
    expect(init?.body).toBe(JSON.stringify({ title: "Nasi Goreng" }));
    expect(new Headers(init?.headers).get("Content-Type")).toBe(
      "application/json",
    );
  });

  it("returns undefined for 204 No Content responses", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(null, { status: 204 }),
    );

    const result = await apiRequest("/recipes/1", { method: "DELETE" });
    expect(result).toBeUndefined();
  });

  it("throws ApiError with payload error message on non-OK response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Tidak diizinkan" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );

    await expect(api.get("/auth")).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
      message: "Tidak diizinkan",
    });
  });

  it("extracts error messages with fallback", () => {
    expect(
      getErrorMessage(new ApiError(500, { message: "Server sibuk" }), "x"),
    ).toBe("Server sibuk");
    expect(getErrorMessage("unknown", "Fallback")).toBe("Fallback");
  });
});
