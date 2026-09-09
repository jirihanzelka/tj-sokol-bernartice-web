# Doplnění obsahu webu

Kostra je připravená pro postupné doplňování. Chybějící údaj ponechte prázdný; stránka zobrazí stručnou informaci a nabídne kontakt. Nevyplňujte odhady jako platný rozvrh nebo cenu.

## Co zjistit jako první

U každého oddílu potvrdit, zda nyní funguje, a získat:

- věkové skupiny a případnou volnou kapacitu,
- den, čas, sezónní platnost a místo pravidelných aktivit,
- jméno vedoucího a kontakt určený ke zveřejnění,
- způsob domluvy první návštěvy,
- příspěvky a potřebné vybavení,
- aktuální vlastní fotografii s oprávněním ke zveřejnění.

Údaje oddílů se doplňují do `src/data/content.ts`. Obecný kontakt a údaje spolku jsou v `src/data/site.ts`.

## Rozvrh a akce

V `src/data/program.ts` mají pravidelný rozvrh (`regularActivities`) a jednorázové akce (`clubEvents`) oddělené seznamy. `sectionSlug` propojuje aktivitu s oddílem. Akce udržujte od nejbližší, proběhlé odstraňte; první se zobrazí na úvodu. U rozvrhu ověřit sezónu, čas, místo a skupinu. U akce potvrdit datum, čas, místo, pořadatele, pro koho je určena a případnou registraci. Nevkládat zkušební události do veřejného programu.

## Sportoviště

Údaje se doplňují do `src/data/venue-details.ts` podle slugů sportovišť. U každého sportoviště doplnit vybavení, provozní podmínky a kontakt správce. Možnost pronájmu, ceny a rezervace zveřejnit až po potvrzení. Sídlo spolku není automaticky místo tréninku.

## O Sokolu a kontakt

Doplnit další členy vedení, kontakty na oddíly a správce sportovišť. Před zveřejněním zkontrolovat aktuálnost stávajícího obecného kontaktu. Doplnit konkrétní možnosti dobrovolnické pomoci.

## Fotografie a historie

Současné obrazové podklady zůstávají zachované. Nové aktuální fotografie patří k oddílu či akci; historické snímky do historie. Archivní informace nevydávat za současnou nabídku.

## Kontrola po doplnění

Spustit `npm run build`. Zkontrolovat změněnou stránku na počítači i mobilu a vyzkoušet kontaktní a mapové odkazy. Prázdné stavy mají zmizet pouze tam, kde byly údaje skutečně doplněny.
