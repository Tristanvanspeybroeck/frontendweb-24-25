# Dossier

- Student: Tristan Van Speybroeck
- Studentennummer: 202300368
- E-mailadres: <mailto:tristan.vanspeybroeck@student.hogent.be>
- Demo: <https://hogent.cloud.panopto.eu/Panopto/Pages/Viewer.aspx?id=3c24bf03-462d-4a9f-a0fa-b24c009f1936>
- GitHub-repository: <https://github.com/HOGENT-frontendweb/frontendweb-2425-Tristanvanspeybroeck>
- Front-end Web Development
  - Online versie: geen (voor in augustus)
- Web Services:
  - Online versie: <https://frontendweb-2425-tristanvanspeybroeck.onrender.com>

## Logingegevens

### Lokaal

#### Admin: 
- Gebruikersnaam/e-mailadres: tristan.vanspeybroeck@student.hogent.be
- Wachtwoord: 12345678

#### Member: 
- Gebruikersnaam/e-mailadres: giel.vanderspiegel@student.hogent.be
- Wachtwoord: 12345678

### Online

#### Admin: 
- Gebruikersnaam/e-mailadres: tristan.vanspeybroeck@student.hogent.be
- Wachtwoord: 12345678

#### Member: 
- Gebruikersnaam/e-mailadres: giel.vanderspiegel@student.hogent.be
- Wachtwoord: 12345678

## Projectbeschrijving

Mijn project gaat over het aanmaken en beheren van toernooien. Gebruikers kunnen toernooien aanmaken waarin andere leden zich kunnen inschrijven en ook zelf toernooien aanmaken. Alleen de maker van een toernooi heeft de rechten om dat toernooi te beheren.

Leden kunnen daarnaast teams aanmaken en beheren. Ze kunnen zichzelf inschrijven in een team en samenwerken met andere leden. Alleen leden met het type "admin" hebben de bevoegdheid om andere leden uit een team te verwijderen, tenzij een lid ervoor kiest zichzelf uit te schrijven.

### ERD

![ERD image](https://kroki.io/erd/svg/eNqFkLsOgzAMRXd_RWakDPwDSwc2NtQhUItabQIy7sDflzzaFKhElsTOvcePtuHxxc5YdHKFgm5gzQP5UoHPwQ3nnmkSGh0MIWEEYWLqsR4dLgBtjbZDjt7gQWvoCR2x3IP6I2nQ2FQixGsNWVPrxTjQLGx8mcpbZJm8LzsCOIDQk_Ytf3lhGPQ__7CRuHenJs683qoKrUu1hcA2TJK8VYjTq1LrQh0GgEPmFJBWCfmZ29pofxgK4nkD2BSoqQ==)

## Screenshots

(Screenshots zijn voor in augustus wanneer ik frontend maak.)

## API calls

### Member

-	`GET /api/members`: alle members ophalen
-	`GET /api/members/:id`: member met een bepaald id ophalen
-	`PUT /api/members/:id`: member met een bepaald id bijwerken
-	`POST /api/members`: member aanmaken
-	`DELETE /api/members/:id`: member met een bepaald id verwijderen

### Team

-	`GET /api/teams`: alle teams ophalen
-	`GET /api/teams/:id`: team met een bepaald id ophalen
-	`PUT /api/teams/:id`: team met een bepaald id bijwerken
-	`POST /api/teams`: een team aanmaken
-	`DELETE /api/teams/:id`: team met een bepaald id verwijderen

### Tournament
-	`GET /api/tournaments`: alle tournaments ophalen
-	`GET /api/tournaments/me`: alle tournaments ophalen van een ingelogde member
-	`GET /api/tournaments/:id`: tournament met een bepaald id ophalen
-	`POST /api/tournaments`: een tournament aanmaken
-	`PUT /api/tournaments/:id`: tournament met een bepaald id bijwerken 
-	`DELETE /api/tournaments/:id`: tournament met een bepaald id verwijderen

### MemberTeam
-	`GET /api/teams/:id/members`: alle members van team met een bepaald id ophalen
-	`GET /api/teams/:id/members/:memberId `:member met een bepaald id van een team met een bepaald id ophalen
-	`PUT /api/teams/:id/members/:memberId `: member met een bepaald id van een team met een bepaald id bijwerken (zijn type)
-	`POST /api/teams/:id/members`: ingelogde member inschrijven in een team met een bepaald id
-	`DELETE /api/teams/:id/members/:memberId`: member met een bepaald id van een team met een bepaald id verwijderen

### TeamTournament
-	`GET /api/tournaments/:id/teams`: alle teams van een tournament met een bepaald id ophalen
-	`GET /api/tournaments/:id/teams/:teamId`: team met een bepaald id van een tournament met een bepaald id ophalen
-	`POST /api/tournaments/:id/teams/:teamId`: team met een bepaald id in een tournament met een bepaald id schrijven
-	`DELETE /api/tournaments/:id/teams/:teamId`: team met een bepaald id uit een tournament met een bepaald id schrijven

### MemberTournament:
-	`GET /api/tournaments/:id/members`:alle members van een tournament met een bepaald id ophalen
-	`GET  /api/tournaments/:id/members/:memberId`: member met een bepaald id van een tournament met een bepaald id ophalen
-	`POST /api/tournaments/:id/members`: ingelogde member in een tournament met een bepaald id schrijven
-	`DELETE /api/tournaments/:id/members`: ingelogde member uit een tournament met een bepaald id schrijven


## Behaalde minimumvereisten

### Front-end Web Development

#### Componenten

- [ ] heeft meerdere componenten - dom & slim (naast login/register)
- [ ] applicatie is voldoende complex
- [ ] definieert constanten (variabelen, functies en componenten) buiten de component
- [ ] minstens één form met meerdere velden met validatie (naast login/register)
- [ ] login systeem

#### Routing

- [ ] heeft minstens 2 pagina's (naast login/register)
- [ ] routes worden afgeschermd met authenticatie en autorisatie

#### State management

- [ ] meerdere API calls (naast login/register)
- [ ] degelijke foutmeldingen indien API-call faalt
- [ ] gebruikt useState enkel voor lokale state
- [ ] gebruikt gepast state management voor globale state - indien van toepassing

#### Hooks

- [ ] gebruikt de hooks op de juiste manier

#### Algemeen

- [ ] een aantal niet-triviale én werkende e2e testen
- [ ] minstens één extra technologie
- [ ] node_modules, .env, productiecredentials... werden niet gepushed op GitHub
- [ ] maakt gebruik van de laatste ES-features (async/await, object destructuring, spread operator...)
- [ ] de applicatie start zonder problemen op gebruikmakend van de instructies in de README
- [ ] de applicatie draait online
- [ ] duidelijke en volledige README.md
- [ ] er werden voldoende (kleine) commits gemaakt
- [ ] volledig en tijdig ingediend dossier

### Web Services

#### Datalaag

- [x] voldoende complex en correct (meer dan één tabel (naast de user tabel), tabellen bevatten meerdere kolommen, 2 een-op-veel of veel-op-veel relaties)
- [x] één module beheert de connectie + connectie wordt gesloten bij sluiten server
- [x] heeft migraties - indien van toepassing
- [x] heeft seeds

#### Repositorylaag

- [ ] definieert één repository per entiteit - indien van toepassing (niet van toepassing)
- [ ] mapt OO-rijke data naar relationele tabellen en vice versa - indien van toepassing (niet van toepassing)
- [ ] er worden kindrelaties opgevraagd (m.b.v. JOINs) - indien van toepassing (niet van toepassing)

#### Servicelaag met een zekere complexiteit

- [x] bevat alle domeinlogica
- [x] er wordt gerelateerde data uit meerdere tabellen opgevraagd
- [x] bevat geen services voor entiteiten die geen zin hebben zonder hun ouder (bv. tussentabellen)
- [x] bevat geen SQL-queries of databank-gerelateerde code

#### REST-laag

- [x] meerdere routes met invoervalidatie
- [x] meerdere entiteiten met alle CRUD-operaties
- [x] degelijke foutboodschappen
- [x] volgt de conventies van een RESTful API
- [x] bevat geen domeinlogica
- [x] geen API calls voor entiteiten die geen zin hebben zonder hun ouder (bv. tussentabellen)
- [x] degelijke autorisatie/authenticatie op alle routes

#### Algemeen

- [x] er is een minimum aan logging en configuratie voorzien
- [x] een aantal niet-triviale én werkende integratietesten (min. 1 entiteit in REST-laag >= 90% coverage, naast de user testen)
- [x] node_modules, .env, productiecredentials... werden niet gepushed op GitHub
- [x] minstens één extra technologie die we niet gezien hebben in de les
- [x] maakt gebruik van de laatste ES-features (async/await, object destructuring, spread operator...)
- [x] de applicatie start zonder problemen op gebruikmakend van de instructies in de README
- [x] de API draait online
- [x] duidelijke en volledige README.md
- [x] er werden voldoende (kleine) commits gemaakt
- [x] volledig en tijdig ingediend dossier

## Projectstructuur

### Front-end Web Development

(Dit wordt gegeven in augustus waneer ik frontend maak.)

### Web Services
### Structuur van mijn applicatie

Mijn applicatie is gestructureerd in een duidelijke hiërarchie, met een topmap genaamd `webservices-tournament`. Binnen deze hoofdmap bevinden zich de submappen en bestanden die samen zorgen voor een georganiseerde en schaalbare applicatie.

### 1. Hoofdmap: `webservices-tournament/`
De hoofdmap bevat alle belangrijke onderdelen van de applicatie en is georganiseerd als volgt:

- **`__tests__/`**  
  Bevat de testbestanden en gerelateerde resources.  
  - **Submappen:**
    - **`helpers/`**: Tests die hulpmethoden en functionaliteiten testen. zoals bv: login  
    - **`rest/`**: Tests voor de REST-API.  
  - Door tests apart te houden in deze map blijft de broncode gescheiden van de testlogica.

- **`config/`**  
  Bevat omgevingsspecifieke configuratiebestanden.  
  - **Bestanden:**
    - `default.ts`: Standaardinstellingen die gelden in alle omgevingen.  
    - `development.ts`, `production.ts`, `testing.ts`: Specifieke instellingen per omgeving, zoals database-URL’s of jwt-secrets.  
    - `custom-environment-variables.ts`: Maakt gebruik van omgevingsvariabelen voor gevoelige instellingen.  
  - Deze map is geplaatst buiten de `src`-map om configuraties gescheiden te houden van de applicatielogica.

- **`src/`**  
  Bevat de broncode van de applicatie, georganiseerd in verschillende submappen:
  - **`core/`**: De kernfunctionaliteiten en configuraties, zoals middleware en error handling.
  - **`data/`**: Beheert alle database-gerelateerde bestanden, waaronder het Prisma-schema (`schema.prisma`) en seed-scripts (`seed.ts`) voor testdata.
  - **`rest/`**: De REST-API-implementatie met controllers en routes.
  - **`service/`**: Bevat de businesslogica van de applicatie, die de controllers ondersteunt.
  - **`types/`**: Bevat alle TypeScript-typen en interfaces voor consistentie.

  ### 2. Bestanden in de `src/` map

Naast de mappenstructuur bevat de hoofdmap van het project ook enkele belangrijke bestanden die de initiatie van de applicatie regelen:

- **`createServer.ts`**:  
  Dit bestand is verantwoordelijk voor het opzetten van de Koa-server. Het installeert middleware, initialiseert de data-laag (zoals de database) en registreert de REST-API-routes. Het retourneert een object met methoden om de server te starten en te stoppen.

- **`index.ts`**:  
  Het startpunt van de applicatie. Dit bestand roept de `createServer` functie aan om de server te creëren en te starten. Het behandelt ook afsluitingssignalen (`SIGTERM`, `SIGQUIT`) om de server netjes af te sluiten wanneer de applicatie wordt gestopt.

  ### Design Patterns

- **Service Layer Pattern**: De `service/` map bevat de businesslogica van de applicatie. De controllers in de `rest/` map roepen deze services aan, waardoor de logica gescheiden is van de API-handlers.

- **MVC Pattern**: 
  - **Controller**: `rest/` behandelt inkomende HTTP-verzoeken.
  - **Model**: `service/` verwerkt de businesslogica.
  - **View**: Omdat het een backend is, wordt de API zelf als de "view" gezien die gegevens aan de client levert.

- **Factory Pattern**: `createServer.ts` fungeert als een fabriek voor het creëren en starten van de Koa-server.

## Extra technologie

### Front-end Web Development

(Dit wordt gegeven in augustus waneer ik frontend maak.)

### Web Services
De extra technologie die ik heb toegevoegd aan mijn project is apiDoc. apiDoc wordt gebruikt om automatisch de documentatie voor mijn API te genereren. Dit maakt het makkelijker om de werking van de API te begrijpen en te delen met andere ontwikkelaars.

Door annotaties toe te voegen aan de code, kan apiDoc een overzichtelijke en interactieve documentatie creëren die de verschillende API-endpoints beschrijft. Bijvoorbeeld, de gebruikte HTTP-methoden, de parameters en verwachte reacties.

Link naar het npm package:
<https://www.npmjs.com/package/apidoc>

## Gekende bugs

### Front-end Web Development

(Dit wordt gegeven in augustus wanneer ik frontend maak, indien nodig.)

### Web Services

geen

## Reflectie

Dit project was zeker een grote uitdaging voor mij, vooral omdat ik het mezelf moeilijk heb gemaakt. Het project zelf was op bepaalde momenten erg leuk, maar ook stressvol door de hoeveelheid werk die erin ging zitten. Ik heb veel geleerd over hoe een backend werkt en hoe je een backend-applicatie opzet. Uiteraard zou ik bij een nieuw project niet alles zonder opzoekwerk of cursussen kunnen doen, maar het zal in de toekomst sneller en efficiënter gaan omdat ik nu een goede basis heb.

Voor een volgend project zou ik het mezelf minder moeilijk maken, zodat ik ook tijd heb om ook aan frontend te kunnen werken. Dit was een van de grootste uitdagingen: door de tijd die ik in de backend moest steken en de deadlines van andere vakken, had ik niet genoeg tijd om de frontend af te maken. Wat ik wel positief vond, is dat ik het project uiteindelijk op tijd heb kunnen afronden, ondanks de obstakels.

Over het algemeen was de cursus duidelijk, maar ik merkte dat er op sommige punten toch wat onduidelijkheden waren. In bepaalde delen had ik het gevoel dat er zaken ontbraken die wel behandeld worden in de lessen. Wat ik zeker zou willen toevoegen aan de cursus is een voorbeeldapplicatie die minstens één tussentabel bevat. Dit was een belangrijk onderdeel van het project en de uitleg hierover was soms wat vaag. Hoewel het mogelijk is om dit op te zoeken, kostte dit vaak veel tijd. Verder was de voorbeeldapplicatie die gebruikt werd in de cursus duidelijk en goed opgezet.