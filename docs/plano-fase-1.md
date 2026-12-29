# Fase 1: plano de implementação

Meta: APK que pergunta, monta o treino, guia cada exercício e se ajusta, sem internet e sem conta.
Regras: `docs/metodo.md`. Base: Capacitor 7, HTML/JS puro, sem servidor.

| Arquivo | Responsabilidade |
|---|---|
| `www/js/figura.js` | Desenha o boneco neutro (SVG) a partir das juntas |
| `www/js/poses.js` | Movimento de cada exercício: `POSES[id] = {f(p,s), modo, vista, m1, m2}` |
| `www/js/dados.js` | Textos dos exercícios: nome, passos, dica, erro, nível, etiquetas |
| `www/js/motor.js` | Regras puras: triagem, semana, sessão, progressão (testável em Node) |
| `www/js/nativo.js` | Armazenamento, lembretes, backup com senha, tela ligada |
| `www/js/app.js` | Telas |

Restrições: dados só no aparelho; sem alarme exato (exigência da Play Store); `allowBackup=false`.
Foco da revisão: treino interrompido no meio; sessão sem 3 exercícios possíveis; dor nova durante o treino; virada de semana; backup com senha errada.
