# Contribuire ad A Nonna Sapi

Grazie! Il contributo più prezioso è un **proverbio siciliano autentico** che manca
nell'archivio — magari quello che diceva tua nonna, o la variante del tuo paese.

## Proporre un proverbio (senza codice)

Apri una issue usando il template **“Proponi un proverbio”** e compila:

- testo in siciliano, come lo conosci;
- traduzione in italiano;
- significato in parole tue;
- paese o zona della variante, se la sai;
- provenienza: raccolta scritta, tradizione familiare, detto del paese…

## Aggiungere un proverbio con una pull request

Aggiungi una voce a `data/proverbs.json` con questo schema:

```json
{
  "id": "cu-mangia-fa-muddichi",
  "text": "Cu mangia fa muddichi.",
  "translation": "Chi mangia fa briciole.",
  "meaning": "Chi fa qualcosa lascia sempre qualche traccia o piccolo spreco.",
  "themes": ["cibo", "lavoro"],
  "tags": ["mangiare", "briciole", "spreco"],
  "spicy": false,
  "source": "Wikiquote — Proverbi siciliani"
}
```

Regole:

- `id`: minuscolo, con trattini, unico nel dataset.
- `themes`: uno o più tra `soldi`, `amore`, `famiglia`, `lavoro`, `amici`,
  `pazienza`, `furbizia`, `cibo`, `vita`.
- `tags`: parole chiave italiane che una persona potrebbe scrivere nel dilemma
  (servono all'oracolo per trovare il proverbio giusto).
- `spicy`: `true` se il proverbio contiene volgarità (comparirà solo in
  modalità “Nonna vera”).
- `source`: **obbligatoria**. Niente proverbi inventati: indica la raccolta,
  il paese o la tradizione familiare da cui proviene.
- Nessun campo vuoto.

Prima di aprire la PR, valida il dataset:

```bash
node tests/validate.mjs
```

Deve rispondere `OK`. La stessa validazione gira in automatico su GitHub.

## Contributi al codice

Il progetto è volutamente semplice: HTML/CSS/JS vanilla, zero build, zero
dipendenze. Le PR sono benvenute se mantengono questa semplicità, l'accessibilità
(contrasto, focus visibile, aria) e il funzionamento da file statici su GitHub Pages.

## Licenze

Contribuendo accetti che il codice sia rilasciato sotto licenza MIT e i dati
proverbiali sotto CC BY-SA 4.0 (vedi `LICENSE` e `DATA-LICENSE.md`).
