describe('Tournament list', () => {

  it('should show the tournaments', () => {
    cy.intercept(
      'GET',
      'http://localhost:9000/api/tournaments',
      { fixture: 'tournaments.json' },
    );

    cy.visit('http://localhost:5173');
    cy.get('[data-cy=tournament_list]').should('have.length', 4);
    cy.get('[data-cy="tournament_card_name"]').eq(0).should('contain', 'Rocket League Showdown');
    cy.get('[data-cy="tournament_card_desc"]').eq(0).should('contain', 'Fast-paced 2v2 action');
    cy.get('[data-cy="tournament_card_game"]').eq(0).should('contain', 'Rocket League');
    cy.get('[data-cy="tournament_card_price"]')
      .eq(0)
      .invoke('text')
      .should('include', '300');
    cy.get('[data-cy="tournament_card_date"]')
      .eq(0)
      .invoke('text')
      .should('include', '15/11/2026');
    cy.get('[data-cy="tournament_card_maker_name"]').eq(0).should('contain', 'Giel');

    cy.get('[data-cy="tournament_card_name"]').eq(1).should('contain', 'Smash Bros Ultimate Cup');
    cy.get('[data-cy="tournament_card_name"]').eq(2).should('contain', 'Test Tournament');
    cy.get('[data-cy="tournament_card_name"]').eq(3).should('contain', 'Valorant Clash');
  });

  it('should filters tournaments by search input', () => {
    cy.intercept(
      'GET',
      'http://localhost:9000/api/tournaments',
      { fixture: 'tournaments.json' },
    );

    cy.visit('http://localhost:5173');

    cy.get('[data-cy=tournament_search]').type("Valorant")

    cy.get('[data-cy=tournament_list]').should('have.length', 1);
    cy.get('[data-cy=tournament_card_name]').eq(0).should('contain', 'Valorant Clash');
    cy.get('[data-cy=tournament_card_desc]').eq(0).should('contain', 'Competitive tactical shooter');
    cy.get('[data-cy=tournament_card_game]').eq(0).should('contain', 'Valorant');
    cy.get('[data-cy=tournament_card_price]')
      .eq(0)
      .invoke('text')
      .should('include', '500');
    cy.get('[data-cy=tournament_card_date]')
      .eq(0)
      .invoke('text')
      .should('include', '01/12/2026');
    cy.get('[data-cy=tournament_card_maker_name]').eq(0).should('contain', 'Jorden');
  });

  it('should show alert if there are no tournaments', () => {
    cy.intercept(
      'GET',
      'http://localhost:9000/api/tournaments',
      { fixture: 'no_tournaments.json' },
    ).as('getTournaments');

    cy.visit('http://localhost:5173');

    cy.wait('@getTournaments');

    cy.get('body').invoke('html').then(console.log);
    cy.contains('There are no tournaments yet').should('exist');
});
})