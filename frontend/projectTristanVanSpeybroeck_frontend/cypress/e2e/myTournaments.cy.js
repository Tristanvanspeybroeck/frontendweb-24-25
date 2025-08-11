describe('My tournaments table', () => {
  
  beforeEach(() => {
    cy.login('tristan.vanspeybroeck@student.hogent.be', '12345678');

    cy.intercept(
      'GET',
      'http://localhost:9000/api/tournaments/me',
      { fixture: 'tournaments.json' },
    );
  });

  it('should show tournaments',() => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy=tournament_name]').should('have.length', 4);
    cy.get('[data-cy="tournament_name"]').eq(0).should('have.text', 'Rocket League Showdown');
    cy.get('[data-cy="tournament_game"]').eq(0).should('have.text', 'Rocket League');
    cy.get('[data-cy="tournament_priceMoney"]').eq(0).should('contain', '300');
    cy.get('[data-cy="tournament_date"]').eq(0).should('contain', '15/11/2026');
  });

  it('should sort on name desc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_name"]').click()

    cy.get('[data-cy="tournament_name"]').eq(0).should('have.text', 'Valorant Clash');

  });

  it('should sort on game asc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_game"]').click()

    cy.get('[data-cy="tournament_game"]').eq(2).should('have.text', 'Valorant');

  });

  it('should sort on game desc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_game"]').click()
    cy.get('[data-cy="tournament_header_game"]').click()


    cy.get('[data-cy="tournament_game"]').eq(0).should('have.text', 'Warzone');

  });

  it('should sort on price money asc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_priceMoney"]').click()

    cy.get('[data-cy="tournament_priceMoney"]').eq(0).should('contain', '150');

  });

  it('should sort on price money desc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_priceMoney"]').click()
    cy.get('[data-cy="tournament_header_priceMoney"]').click()

    cy.get('[data-cy="tournament_priceMoney"]').eq(0).should('contain', '500');

  });

  it('should sort on date asc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_date"]').click()

    cy.get('[data-cy="tournament_date"]').eq(0).should('contain', '23/10/2026');

  });

  it('should sort on date desc', () => {

    cy.visit('http://localhost:5173/mytournaments')

    cy.get('[data-cy="tournament_header_date"]').click()
    cy.get('[data-cy="tournament_header_date"]').click()

    cy.get('[data-cy="tournament_date"]').eq(0).should('contain', '10/01/2027');

  });

  it('should show alert when no tournaments are available', () => {
    cy.intercept('GET', 'http://localhost:9000/api/tournaments/me', {fixture: 'no_tournaments.json' });
    cy.visit('http://localhost:5173/mytournaments');
    cy.contains('There are no tournaments yet.').should('exist');
  });

  it('should navigate to tournament detail page on row click', () => {
   cy.visit('http://localhost:5173/mytournaments');

   cy.intercept(
    'GET',
    'http://localhost:9000/api/tournaments/124',
    { fixture: 'tournament.json' }
  );

   cy.intercept(
    'GET',
    'http://localhost:9000/api/tournaments/124/members',
    { body: [] }
  );

   cy.get('[data-cy="tournament_row"]').eq(0).click();

   cy.url().should('include', '/tournaments/124');
   cy.contains('Rocket League Showdown').should('exist');
  });


})