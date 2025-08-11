describe('Tournament details page', () => {
  beforeEach(() => {
  cy.login('tristan.vanspeybroeck@student.hogent.be', '12345678');
});

  it('should show tournament details and members', () => {
    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124', {
      fixture: 'tournament.json',
    });

    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124/members', {
      fixture: 'members.json',
    });

    cy.visit('http://localhost:5173/tournaments/124');


    cy.get('[data-cy="tournament_detail_name"]').should('have.text', 'Rocket League Showdown');
    cy.get('[data-cy="tournament_detail_game"]').should('have.text', 'Rocket League');
    cy.get('[data-cy="tournament_detail_priceMoney"]').should('contain', '300');
    cy.get('[data-cy="tournament_detail_date"]').should('contain', '15/11/2026');

    cy.get('[data-cy="member_row_name"]').eq(0).should('have.text', 'Giel');
    cy.get('[data-cy="member_row_email"]').eq(0).should('have.text', 'Giel@email.com');
    cy.get('[data-cy="member_row_reg"]').eq(0).should('contain', '10/08/2025');

    cy.get('[data-cy=member_row]').should('have.length', 2);
  });

  it('should register member for tournament', () => {
  cy.visit('http://localhost:5173/tournaments/4');

  cy.get('[data-cy=tournament_detail_submit_btn]').click();

  cy.get('[data-cy="member_row_name"]').should('have.text', 'Tristan');
  cy.get('[data-cy="member_row_email"]').should('have.text', 'tristan.vanspeybroeck@student.hogent.be');
});

  it('should unregister member for tournament', () => {
  cy.visit('http://localhost:5173/tournaments/4');

  cy.get('[data-cy=tournament_detail_submit_btn]').click();

  cy.get('body').should('not.contain', 'Tristan');
  cy.get('body').should('not.contain', 'tristan.vanspeybroeck@student.hogent.be');
});
  it('should show alert if no members are registered', () => {
    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124', {
      fixture: 'tournament.json',
    });

    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124/members', {
      body: [],
    });

    cy.visit('http://localhost:5173/tournaments/124');
    cy.contains('There are no members registered yet').should('exist');

  });

  it('should show "Register" button if member is not registered', () => {
    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124', {
      fixture: 'tournament.json',
    });

    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124/members', {
      body: [],
    });

    cy.visit('http://localhost:5173/tournaments/124');

    cy.get('[data-cy=tournament_detail_submit_btn]').should('contain', 'Register');
});

  it('should show "unregister" button if member is registered', () => {
    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124', {
      fixture: 'tournament.json',
    });

    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124/members', {
      fixture: 'members_with_login.json',
    });

    cy.intercept('GET', 'http://localhost:9000/api/tournaments/124/members/1', {
    fixture: 'member.json',
    });

    cy.visit('http://localhost:5173/tournaments/124');

    cy.get('[data-cy=tournament_detail_submit_btn]').should('contain', 'Unregister');
});


})