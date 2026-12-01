---
title: "Kernebyg"
status: alpha
pill_label: "Tidlig version · 2026"
summary: "AI-tilbudsplatform for danske håndværkere: udbudsradar, AI-genererede tilbud og forbrugerjura på private sager. Bygget sammen med CopenAI og kørende i produktion på Vercel."
featured: true
order: 15
---

## Problem

Håndværkere taber udbud på tid, ikke på pris. Fristen er overskredet, før tilbuddet er skrevet.

## Løsning

Kernebyg finder relevante udbud automatisk, trækker tilbudsfrist og krav ud af udbudsmaterialet og skriver et første udkast til tilbud med AI. På private sager håndterer den også forbrugerjuraen: fortrydelsesret, seks-dages-reglen og sidefod.

## Status

- Udbudsradar, AI-tilbudsgenerering og flowet til private sager er bygget og testet.
- Test af både backend og frontend kører grønt i den kode, der ligger i produktion.
- Databasemigreringerne er kørt mod den rigtige produktionsdatabase.

## Det jeg har lært

- Fristhåndtering slår priskonkurrence i udbudsværktøjer.
- Forbrugerjura i genereret tekst skal valideres af et menneske og ikke antages korrekt.
- Når man bygger sammen med en samarbejdspartner i samme kodebase, skal det aftales eksplicit, hvem der rører hvad.
