describe('Add and remove tournament', () => {
  beforeEach(() => {
    cy.login('tristan.vanspeybroeck@student.hogent.be', '12345678');
  });

  it('should add a tournament', () => {
    cy.visit('http://localhost:5173/tournaments/add');

    cy.get('[data-cy=name_input]').type('New Tournament');
    cy.get('[data-cy=description_input]').type('Testing creating a tournament');
    cy.get('[data-cy=game_input]').type('Warzone');
    cy.get('[data-cy=priceMoney_input]').type('200');
    cy.get('[data-cy=date_input]').type('2026-10-23T18:00');

    cy.get('body').click(0, 0);
    cy.get('[data-cy=submit_tournament]').click();

    cy.get('[data-cy=tournament_name]').eq(0).contains('New Tournament');
    cy.get('[data-cy=tournament_game]').eq(0).contains('Warzone');
    cy.get('[data-cy=tournament_priceMoney]').eq(0).contains('€ 200,00');
    cy.get('[data-cy=tournament_date]').eq(0).contains('23/10/2026');
    cy.get('[data-cy=tournament_name]').should('have.length', 4);
  });

  // it('should remove the transaction', () => {
  //   cy.visit('http://localhost:5173/transactions/'); 
  //   cy.get('[data-cy=transaction_remove_btn]').eq(3).click(); 
  //   cy.get('[data-cy=transaction]').should('have.length', 3); 
  // });

  // it('should show the error message for an invalid amount', () => {
  //   cy.visit('http://localhost:5173/transactions/add');

  //   cy.get('[data-cy=date_input]').type('2024-08-01');
  //   cy.get('[data-cy=place_input]').select(3);
  //   cy.get('[data-cy=amount_input]').type('0');
  //   cy.get('[data-cy=amount_input]').blur();
  //   cy.get('[data-cy=submit_transaction]').click();

  //   cy.get('[data-cy=label_input_error]').contains('0 is not a valid amount');
  // });

  // it('should show error message for an invalid amount', () => {
  //   cy.visit('http://localhost:5173/transactions/add');

  //   cy.get('[data-cy=date_input]').type('2024-08-01'); 
  //   cy.get('[data-cy=place_input]').select(3); 
  //   cy.get('[data-cy=amount_input]').type(0);
  //   cy.get('body').click(0, 0);
  //   cy.get('[data-cy=submit_transaction]').click(); 
  //   cy.get('[data-cy=label_input_error]').contains('0 is not a valid amount');
  // });
});