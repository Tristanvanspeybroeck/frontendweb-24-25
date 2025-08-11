# Examenopdracht Front-end Web Development & Web Services

- Student: Tristan Van Speybroeck
- Studentennummer: 202300368
- E-mailadres: <mailto:tristan.vanspeybroeck@student.hogent.be>

## Vereisten

Ik verwacht dat volgende software reeds geïnstalleerd is:

- [NodeJS v17 or higher](https://nodejs.org/)
- [Yarn](https://yarnpkg.com/)
- [MySQL v8](https://dev.mysql.com/downloads/windows/installer/8.0.html)
- [MySQL Workbench](https://dev.mysql.com/downloads/workbench/)

## Front-end

## Opstarten

- Maak allereerst een `.env` (development) of `.env.test` (testing) bestand aan in de root van de map projectTristanVanSpeybroeck_frontend met de hieronder gezette code. Pas vervolgens de link aan indiend nodig.

```
VITE_API_URL='http://localhost:9000/api'

```

### Development

- Naar de juiste map navigeren: `cd .\frontend\projectTristanVanSpeybroeck_frontend`
- Installeer alle dependencies van het project: `yarn`
- Zorg ervoor dat er zeker een `.env` bestand bestaat (zoals hierboven wordt uitgelegd).
- Voer de migraties uit: `yarn migrate:dev`
- Start the development server: `yarn dev`
- Start ook de back-end op zoals hier onder beschreven.

## Testen

 - Zorg dat beide (front - en back-end) zijn opgestart.
 - Naar de juiste map navigeren: `cd .\frontend\projectTristanVanSpeybroeck_frontend`
 - Voer dan het volgende commando uit: `yarn test`
 - selecteer vervolgens ``E2E testing`` in het Cypress-window.
 - Kies de gewenste tests om uit te voeren.

## Back-end

## Opstarten

- Maak allereerst een `.env` (development) of `.env.test` (testing) bestand aan in de root van de map webservices-tournament met de hieronder gezette code. Vul vervolgens de gecapitaliseerde gegevens tussen "< >" aan met de eigen overeenkomende gegevens in uw `.env` of `.env.test` bestand aan.

```
NODE_ENV=development
DATABASE_URL=mysql://<USERNAME>:<PASSWORD>@localhost:3306/<DATABASE_NAME>
AUTH_JWT_SECRET=<YOUR-JWT-SECRET>
```

### Development

- Naar de juiste map navigeren: `cd .\webservices-tournament\`
- Installeer alle dependencies van het project: `yarn`
- Zorg ervoor dat er zeker een `.env` bestand bestaat (zoals hierboven wordt uitgelegd).
- Voer de migraties uit: `yarn migrate:dev`
- Start the development server: `yarn start:dev`

### Documentatie

indien u de bijhorende apiDoc documentatie wilt raadplegen om extra verduidelijkingen bij de API calls van de web-applicatie te verkrijgen, voert u het commando `yarn grunt` uit.

## Testen

- Naar de juiste map navigeren: `cd .\webservices-tournament\`
- Installeer alle dependencies van het project: `yarn`
- Zorg ervoor dat er zeker een `.env.test` bestand bestaat (zoals hierboven wordt uitgelegd).
- Voer de migraties uit: `yarn migrate:test`
- Voer de testen uit: `yarn test`
  - Telkens een testsuite uitgevoerd wordt zal een nieuwe server opgestart worden. U zal geen output zien, aangezien logging is uitgeschakeld om de output overzichtelijker te maken.
  - De gebruikerssuite zal iets langer duren (ongeveer 6 seconden) voor deze volbracht wordt. Dit is normaal, aangezien er veel cryptografische bewerkingen worden uitgevoerd.
  - Ook de projectsuite kan iets langer duren (ook ongeveer 6 seconden), dit is volkomen normaal.
- Indien u de testen met dekking wil uitvoeren gebruikt u het commando: `yarn test:coverage`
  - Hierdoor zal u een dekkingsrapport verkrijgen in de map: `__tests__/coverage`
  - U kan het dekkingsrapport in uw browser bekijken door het bestand `__tests__/coverage/lcov-report/index.html` te openen.
  