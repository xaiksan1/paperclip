// Alexandria : une adresse de service n'a qu'une source, la table SERVICES de ADAM/ecosystem.config.js, que pm2
// pose dans l'env de Paperclip (ADRESSE_<NOM>). Un texte d'agent (valeur d'env « plain », fichier de consignes)
// peut donc la nommer, `${ADRESSE_VINZ}`, au lieu de recopier un port qui finirait par diverger.
// Seuls les noms ADRESSE_* sont résolus (aucune autre variable du serveur ne peut fuir vers un agent), et une
// adresse absente lève AdresseAbsente : jamais de valeur devinée ni de chaîne vide.
const REFERENCE_RE = /\$\{(ADRESSE_[A-Z0-9_]+)\}/g;

export class AdresseAbsente extends Error {}

export function resoudreAdresses(valeur: string, env: NodeJS.ProcessEnv = process.env): string {
  return valeur.replace(REFERENCE_RE, (_tout, nom: string) => {
    const adresse = env[nom];
    if (!adresse) {
      throw new AdresseAbsente(`Adresse ${nom} absente de l'env du serveur (posée par pm2 depuis SERVICES)`);
    }
    return adresse;
  });
}
