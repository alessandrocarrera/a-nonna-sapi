# A Nonna Sapi

### La nonna sa. Tu chiedi, lei sentenzia.

Proverbi siciliani autentici per soldi, amore, famiglia, lavoro e giornate storte:
un oracolo pop, il proverbio del giorno da condividere, un quiz e un archivio ricercabile.
Gratis, per tutti, senza account e senza tracciamento.

![A Nonna Sapi — la nonna sa, tu chiedi, lei sentenzia](assets/social-preview.png)

**▶ Demo:** https://alessandrocarrera.github.io/a-nonna-sapi/

> «Cu mangia fa muddichi.» — *Chi mangia fa briciole.*

## Cosa fa

- **Chiedi alla nonna** — scegli una situazione (soldi, amore, famiglia, lavoro, amici,
  pazienza, furbizia, cibo, vita) o scrivi il tuo dilemma: la nonna risponde con un
  proverbio vero, traduzione italiana, significato e una sentenza pratica.
- **Proverbio del giorno** — uno al giorno, uguale per tutti, con card PNG da scaricare
  e condividere su WhatsApp o Instagram.
- **Quiz della nonna** — completa il proverbio o indovina il significato, con punteggio,
  serie e record salvati nel browser.
- **Archivio** — oltre 160 proverbi ricercabili per parola e tema.
- **Versione pulita / Nonna vera** — di default niente volgarità; con un tocco, la nonna
  parla come parlava davvero.

## Perché esiste

I proverbi siciliani sono una piccola enciclopedia di vita quotidiana, ma vivono in
raccolte difficili da consultare. *A Nonna Sapi* li rende usabili da chiunque, dal
telefono, in pochi secondi — e li tiene vivi facendoli circolare. Nessun fine
commerciale: è un progetto personale, aperto ai contributi di chi conosce un proverbio
della propria nonna, del proprio paese o della propria variante locale.

## Tecnologia

HTML, CSS e JavaScript vanilla. Zero framework, zero build, zero dipendenze:
si apre da file statici e si pubblica così com'è su GitHub Pages.

```
index.html          pagina unica (mobile-first, accessibile)
css/styles.css      maiolica siciliana: blu, giallo, terracotta, crema
js/app.js           oracolo, proverbio del giorno, quiz, archivio
data/proverbs.json  dataset dei proverbi (fonte indicata per ogni voce)
tests/validate.mjs  validazione automatica del dataset
```

Per provarla in locale:

```bash
python3 -m http.server 8000
# poi apri http://localhost:8000
```

Per validare il dataset:

```bash
node tests/validate.mjs
```

## Contribuire un proverbio

Conosci un proverbio siciliano che manca? È il contributo più gradito.

1. Apri una issue con il template **“Proponi un proverbio”** (testo in siciliano,
   traduzione, significato, paese/variante se la sai, e da dove lo conosci).
2. Oppure apri una pull request aggiungendo una voce a `data/proverbs.json`,
   seguendo lo schema in [CONTRIBUTING.md](CONTRIBUTING.md).

Regola d'oro: **niente proverbi inventati**. Solo proverbi autentici, con una fonte
o una provenienza dichiarata (raccolta, paese, tradizione familiare).

## Fonti e licenze

- Proverbi e traduzioni: raccolta
  [Wikiquote “Proverbi siciliani”](https://it.wikiquote.org/wiki/Proverbi_siciliani),
  che a sua volta attinge alle raccolte storiche di Pitrè, Rapisarda, Traina e altri.
  La fonte è indicata in ogni voce del dataset.
- Significati, sentenze della nonna, temi e tag: scritti per questo progetto.
- **Codice:** licenza [MIT](LICENSE).
- **Dati** (`data/proverbs.json`): [CC BY-SA 4.0](DATA-LICENSE.md), con attribuzione
  a Wikiquote e ai suoi contributori, come richiesto dalla licenza originale.

Alcuni proverbi storici riflettono idee e linguaggio del loro tempo. La nonna li
racconta come documento di cultura popolare, non come verità da approvare in blocco.

## Topic suggeriti per il repository

`sicilian` · `proverbs` · `sicily` · `dialect` · `italian-culture` ·
`static-site` · `github-pages` · `vanilla-javascript` · `open-data`

---

Fatto con cura da [Alessandro Carrera](https://github.com/alessandrocarrera) —
se ti ha fatto sorridere, lascia una ⭐ e condividilo con chi ha una nonna siciliana
(o avrebbe voluto averla).
