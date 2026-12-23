# Kriso.ee – Playwright E2E testimise aruanne

**Esitaja:** Artemi Pavljukovski
**Õppeaine:** Automaattestimine ja UI testid
**Ülesanded:** 13 (Playwright flat), 14 (Page Object Model), 15 (CI/CD).

## Töö sisu

| Ülesanne | Failid | Kontrollid |
| --- | --- | --- |
| 1: Flat | tests/flat/search.spec.ts, cart.spec.ts, filters.spec.ts | ISBN ja märksõnaotsing, kaks ostukorvi toodet ja hindade summa, muusikakategooria ning keele/formaadi filtrid |
| 2: POM | tests/pom/*.pom.spec.ts, pages/*.ts | Samad tegevused Page Object Model klasside kaudu; enne teste kasutatakse beforeAll ja serial |
| 3: CI | .github/workflows/playwright.yml | Push ja PR main-i, Node 20, npm ci, Chromium Ubuntu 24.04-l, E2E ja HTML raport alati |

Otsingu negatiivne sisend: xqzwmfkj. Positiivne otsing: tolkien. ISBN: 9780307588371, pealkiri Gone Girl. Korv: Harry Potter raamatute lisamine ja eemaldamine, koguse ning koguhinna kontroll. Filtrid: muusikaraamatud → Kitarr → English → CD → filtrite eemaldamine.

## Käivitamine

~~~
npm ci
npx playwright install chromium
npx playwright test --project=chromium --workers=1
~~~

Kõik kuus testifaili on tõelised brauseritestid ja nõuavad juurdepääsu saidile https://www.kriso.ee. CI salvestab tõrke korral kuvatõmmised, jäljed ja HTML-raporti (artifact: playwright-report). POM testifailides ei ole tooreid selektoreid.

## Kontrollimise seis 22.12.2026

**Brauseriteste ei ole võimalik avalikust GitHub Actionsi võrgust edukalt käivitada.** Kriso.ee tagastas HTTP 403 ning lehe pealkirja "Ligipääs on piiratud | Kriso". Veateates on kirjas, et sellest võrgust ligipääs on turvalisuse tõttu piiratud. Seega ei pääse testid päris ostukorvi või filtreid kontrollima; edukat E2E testitulemust ei ole. Selle asemel ei kasutata imitatsiooni ega muudeta teste kunstlikult roheliseks.

Diagnostika: https://github.com/ArtemipavlJusovski/playwright-kriso/actions/runs/51088336254

## GitHub Actionsi tegelik tulemus

CI jooks: https://github.com/ArtemipavlJusovski/playwright-kriso/actions/runs/51090002950

- npm ci: **PASS**
- TypeScript: **PASS** (npx tsc --noEmit)
- Chromiumi installimine (Ubuntu 24.04): **PASS**
- Reaalsed E2E testid: **BLOCKED / FAIL**, sest Kriso.ee kuvab 403 turvapiirangu lehte.
- 31 testijuhtu leiti; 6 esimest (üks igas kuuest failist) ebaõnnestusid beforeAll veebilehe ligipääsu kontrollis, 25 jäid käivitamata. Seega ei ole saadud valideerida ülejäänud ostukorvi/filtrite funktsiooni.
- HTML-raport koos kuvatõmmistega laaditi üles: https://github.com/ArtemipavlJusovski/playwright-kriso/actions/runs/51090002950/artifacts/17561575510

Tulemuste esitamisel ei tohi nimetada E2E teste läbituks, kuigi kood läbib TypeScripti kontrolli.


Mallide TODO-kohad on täidetud, kuid pärast saidi ligipääsu taastumist tuleb päris UI-l kontrollida semantilisi lokaatoreid ja vajaduse korral parandada neid enne lõplikku esitamist. Flat korvitestis on veel algse malli CSS-klassi põhised summa ja koguse lokaatoreid – need tuleb asendada ligipääsetavate semantiliste lokaatoreidega, kui veebilehe markup seda võimaldab.

**Õpetaja esitamisnõue:** Pull Request originaalrepositooriumisse JA edukalt läbitud CI jooksu link PR kirjelduses. Nõutud edukat CI-d ei ole veel saavutatud, seega pole ülesanded hindamiseks lõplikult esitatud. Lahendus on testida kooli/arvuti võrgus, kus Kriso avaneb, või saada õpetajalt juhis lubatud testimiskeskkonna kohta.
