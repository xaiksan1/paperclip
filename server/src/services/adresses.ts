import { AdresseAbsente, resoudreAdresses as resoudre } from "@paperclipai/adapter-utils/adresses";
import { unprocessable } from "../errors.js";

// La règle elle-même vit dans @paperclipai/adapter-utils/adresses (partagée avec les adaptateurs, qui résolvent aussi
// les fichiers de consignes). Ici, une adresse absente devient une erreur 422 du serveur.
export function resoudreAdresses(valeur: string, env: NodeJS.ProcessEnv = process.env): string {
  try {
    return resoudre(valeur, env);
  } catch (e) {
    if (e instanceof AdresseAbsente) throw unprocessable(e.message);
    throw e;
  }
}
