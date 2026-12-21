import { describe, expect, it } from "vitest";
import { AdresseAbsente, resoudreAdresses } from "@paperclipai/adapter-utils/adresses";

// Les fichiers de consignes des agents nomment les adresses (`${ADRESSE_X}`) ; l'adaptateur claude_local les rend
// littérales avant de les donner à Claude Code, qui refuse toute commande où une variable apparaît.
describe("adresses dans les consignes", () => {
  const env = { ADRESSE_PAPERCLIP: "http://paperclip.invalid:3" };

  it("rend chaque adresse littérale, partout dans le texte", () => {
    const md = "- Seul outil : `curl` vers `${ADRESSE_PAPERCLIP}`.\n- Tickets : `GET ${ADRESSE_PAPERCLIP}/api/issues`";
    expect(resoudreAdresses(md, env)).toBe(
      "- Seul outil : `curl` vers `http://paperclip.invalid:3`.\n- Tickets : `GET http://paperclip.invalid:3/api/issues`",
    );
  });

  it("laisse les autres variables et les gabarits Paperclip intacts", () => {
    const md = "${HOME} {{agent.name}} $PAPERCLIP_API_URL";
    expect(resoudreAdresses(md, env)).toBe(md);
  });

  it("refuse une adresse absente au lieu de la deviner", () => {
    expect(() => resoudreAdresses("${ADRESSE_INCONNUE}", env)).toThrow(AdresseAbsente);
  });
});

// Le modèle d'un agent (promptTemplate, où son AGENTS.md est recopié) passe aussi par Paperclip.
describe("adresses dans le promptTemplate", () => {
  it("rend les adresses du modèle, jamais celles d'une valeur de contexte", async () => {
    const { renderTemplate } = await import("@paperclipai/adapter-utils/server-utils");
    const avant = process.env.ADRESSE_ESSAI_GABARIT;
    process.env.ADRESSE_ESSAI_GABARIT = "http://essai.invalid:7";
    try {
      const rendu = renderTemplate("Appelle ${ADRESSE_ESSAI_GABARIT}/api. Ticket : {{context.texte}}", {
        context: { texte: "${ADRESSE_ESSAI_GABARIT}" },
      });
      expect(rendu).toBe("Appelle http://essai.invalid:7/api. Ticket : ${ADRESSE_ESSAI_GABARIT}");
    } finally {
      if (avant === undefined) delete process.env.ADRESSE_ESSAI_GABARIT;
      else process.env.ADRESSE_ESSAI_GABARIT = avant;
    }
  });
});
