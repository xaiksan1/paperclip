#!/usr/bin/env bash
# Paperclip démarre par le lanceur de Chapel XVI : PAPERCLIP_AGENT_JWT_SECRET (la clé qui signe la clé courte de chaque
# exécution d'agent claude_local, PAPERCLIP_API_KEY) vient du Sanctuaire, jamais d'un fichier ni de la config pm2.
# Sans elle, les agents n'ont pas de clé et la porte des cartes perforées ne peut pas les reconnaître.
# Le lanceur remplace son process par node (même PID : pm2 suit le vrai programme) ; Sanctuaire fermé au démarrage :
# il réessaie 90 s, puis pm2 relance.
cd /home/ichigo/alexandria/paperclip
exec /home/ichigo/alexandria/ADAM/.venv/bin/python3 /home/ichigo/alexandria/porta-mundi/chapel_xvi_run.py paperclip -- \
  node --import ./server/node_modules/tsx/dist/loader.mjs ./server/src/index.ts
