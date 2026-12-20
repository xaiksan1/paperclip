import { describe, expect, it } from "vitest";
import { resoudreAdresses } from "../services/adresses.js";
import { secretService } from "../services/secrets.js";

describe("resoudreAdresses", () => {
  const env = { ADRESSE_VINZ: "http://vinz.invalid", SECRET: "ne-sort-pas" };

  it("remplace une adresse nommée, avec un suffixe", () => {
    expect(resoudreAdresses("${ADRESSE_VINZ}/v1", env)).toBe("http://vinz.invalid/v1");
  });

  it("laisse une valeur sans référence intacte", () => {
    expect(resoudreAdresses("http://exemple.invalid", env)).toBe("http://exemple.invalid");
  });

  it("ne résout que les ADRESSE_*", () => {
    expect(resoudreAdresses("${SECRET}", env)).toBe("${SECRET}");
  });

  it("refuse une adresse absente", () => {
    expect(() => resoudreAdresses("${ADRESSE_ABSENTE}", env)).toThrow(/ADRESSE_ABSENTE/);
  });
});

describe("secretService et les adresses", () => {
  it("résout les valeurs plain à l'exécution", async () => {
    process.env.ADRESSE_TEST_PAPERCLIP = "http://test.invalid";
    // Les valeurs plain ne touchent pas la base.
    const svc = secretService(null as never);
    const cfg = await svc.resolveAdapterConfigForRuntime("c", {
      env: { ANTHROPIC_BASE_URL: { type: "plain", value: "${ADRESSE_TEST_PAPERCLIP}" } },
    });
    expect((cfg.env as Record<string, string>).ANTHROPIC_BASE_URL).toBe("http://test.invalid");
    const env = await svc.resolveEnvBindings("c", { X: { type: "plain", value: "${ADRESSE_TEST_PAPERCLIP}/a/1" } });
    expect(env.X).toBe("http://test.invalid/a/1");
    delete process.env.ADRESSE_TEST_PAPERCLIP;
  });
});
