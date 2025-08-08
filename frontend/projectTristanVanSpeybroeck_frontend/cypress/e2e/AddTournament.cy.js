describe('Add and remove tournament', () => {
  beforeEach(() => {
    cy.login('tristan.vanspeybroeck@student.hogent.be', '12345678');
  });

  it('should add a tournament', () => {
    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=name_input]').type('New Tournament');
    cy.get('[data-cy=description_input]').type('Testing creating a tournament');
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=priceMoney_input]').clear().type('200');
    cy.get('[data-cy=date_input]').type('2026-10-23T18:00');

    cy.get('body').click(0, 0);
    cy.get('[data-cy=submit_tournament]').click();

    cy.get('[data-cy=tournament_name]').eq(0).contains('New Tournament');
    cy.get('[data-cy=tournament_game]').eq(0).contains('Warzone');
    cy.get('[data-cy=tournament_priceMoney]').eq(0).contains('€ 200,00');
    cy.get('[data-cy=tournament_date]').eq(0).contains('23/10/2026');
    cy.get('[data-cy=tournament_name]').should('have.length', 4);
  });

  it('should remove the tournament', () => {
    cy.visit('http://localhost:5173/mytournaments/'); 
    cy.get('[data-cy=delete_tournament_btn]').eq(0).click(); 
    cy.get('[data-cy=tournament_name]').should('have.length', 3); 
  });

  it('should show the error message for required fields', () => {
    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=submit_tournament]').click();


    cy.contains('Name is required').should('exist');
    cy.contains('Game is required').should('exist');
    cy.contains('Date is required').should('exist');
  });

    it('should show the error message for invalid date', () => {
    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=name_input]').type('Test Tournament');
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=date_input]').type('2020-01-01T12:00');
    cy.get('[data-cy=submit_tournament]').click();

    cy.contains('Date must be in the future').should('exist');
  });

    it('should show the error message for invalid price', () => {
    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=name_input]').type('Test Tournament');
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=date_input]').type('2026-01-01T12:00');
    cy.get('[data-cy=priceMoney_input]').clear().type('-200');
    cy.get('[data-cy=submit_tournament]').click();

    cy.contains('Price cannot be under 0 euro').should('exist');
  });

    it('should add tournament without giving the optional fields', () => {
    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=name_input]').type('Test Tournament');
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=date_input]').type('2026-01-01T12:00');
    cy.get('[data-cy=priceMoney_input]').clear();

    cy.get('body').click(0, 0);
    cy.get('[data-cy=submit_tournament]').click();

    cy.get('[data-cy=tournament_name]').eq(0).contains('Test Tournament');
    cy.get('[data-cy=tournament_game]').eq(0).contains('Warzone');
    cy.get('[data-cy=tournament_priceMoney]').eq(0).contains('€ 0,00');
    cy.get('[data-cy=tournament_date]').eq(0).contains('01/01/2026');
    cy.get('[data-cy=tournament_name]').should('have.length', 4);

    cy.get('[data-cy=delete_tournament_btn]').eq(0).click();
  });
});