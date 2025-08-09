describe('Edit tournament', () => {
  beforeEach(() => {
    cy.login('tristan.vanspeybroeck@student.hogent.be', '12345678');

    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=name_input]').type('Test Tournament');
    cy.get('[data-cy=description_input]').type('Desc');
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=priceMoney_input]').clear().type('200');
    cy.get('[data-cy=date_input]').type('2026-10-23T18:00');

    cy.get('body').click(0, 0);
    cy.get('[data-cy=submit_tournament]').click();
  });

  it('should navigate to edit page and prefill fields', () => {
    cy.visit(`http://localhost:5173/mytournaments/`);

    cy.get('[data-cy=edit_tournament_btn]').eq(0).click();

    cy.get('[data-cy=name_input]').find('input').should('have.value', 'Test Tournament');
    cy.get('[data-cy=description_input]').find('input').should('have.value', 'Desc');
    cy.get('[data-cy=game_input]').find('input').should('have.value', 'Warzone');
    cy.get('[data-cy=priceMoney_input]').find('input').should('have.value', '200');
    cy.get('[data-cy=date_input]').find('input').should('have.value', '2026-10-23T18:00');
  });

  it('should edit a tournament', () => {
    cy.visit(`http://localhost:5173/mytournaments/`);

    cy.get('[data-cy=edit_tournament_btn]').eq(0).click();

    cy.get('[data-cy=name_input]').type(' edit');
    cy.get('[data-cy=description_input]').clear().type('edit');
    cy.get('[data-cy=game_input]').clear().type('Edit');
    cy.get('[data-cy=priceMoney_input]').clear().type('500');
    cy.get('[data-cy=date_input]').clear().type('2026-11-23T18:00');

    cy.get('body').click(0, 0);
    cy.get('[data-cy=submit_tournament]').click();

    cy.reload();

    cy.contains('[data-cy=tournament_name]', 'Test Tournament edit', { timeout: 5000 });
    cy.get('[data-cy=tournament_game]').eq(0).contains('Edit');
    cy.get('[data-cy=tournament_priceMoney]').eq(0).contains('€ 500,00');
    cy.get('[data-cy=tournament_date]').eq(0).contains('23/11/2026');
  });

  it('should cancel editing and return to tournaments page', () => {
  cy.visit('http://localhost:5173/mytournaments/');
  cy.get('[data-cy=edit_tournament_btn]').eq(0).click();

  cy.get('[data-cy=name_input]').type(' should not save');
  cy.get('[data-cy=cancel_tournament_btn]').click();

  cy.url().should('include', '/mytournaments');
  cy.contains('[data-cy=tournament_name]', 'should not save').should('not.exist');
  });

    it('should show the error message for required fields', () => {
    cy.visit('http://localhost:5173/mytournaments/');
    cy.get('[data-cy=edit_tournament_btn]').eq(0).click();

    cy.get('[data-cy=name_input]').find('input').clear();
    cy.get('[data-cy=game_input]').find('input').clear()
    cy.get('[data-cy=date_input]').find('input').clear()

    cy.get('[data-cy=submit_tournament]').click();

    cy.contains('Name is required').should('exist');
    cy.contains('Game is required').should('exist');
    cy.contains('Date is required').should('exist');
    });

    it('should show the error message for invalid price', () => {
    cy.visit('http://localhost:5173/mytournaments/');
    cy.get('[data-cy=edit_tournament_btn]').eq(0).click();

    cy.get('[data-cy=priceMoney_input]').find('input').clear().type('-200');
    cy.get('[data-cy=submit_tournament]').click();

    cy.contains('Price cannot be under 0 euro').should('exist');
  });

    it('should edit tournament without giving the optional fields', () => {
    cy.visit('http://localhost:5173/mytournaments/');
    cy.get('[data-cy=edit_tournament_btn]').eq(0).click();

    cy.get('[data-cy=name_input]').type(' edit');
    cy.get('[data-cy=description_input]').clear()
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=priceMoney_input]').clear()
    cy.get('[data-cy=date_input]').type('2026-11-23T18:00');

    cy.get('body').click(0, 0);
    cy.get('[data-cy=submit_tournament]').click();

    cy.reload();

    cy.contains('[data-cy=tournament_name]', 'Test Tournament edit', { timeout: 5000 });
    cy.get('[data-cy=tournament_game]').eq(0).contains('Warzone');
    cy.get('[data-cy=tournament_priceMoney]').eq(0).contains('€ 0,00');
    cy.get('[data-cy=tournament_date]').eq(0).contains('23/11/2026');
    cy.get('[data-cy=tournament_name]').should('have.length', 4);

  });


  afterEach(() => {
    cy.visit('http://localhost:5173/mytournaments/'); 
    cy.get('[data-cy=delete_tournament_btn]').eq(0).click(); 
  });
});