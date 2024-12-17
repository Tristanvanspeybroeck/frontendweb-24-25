module.exports = function (grunt) {
  // Configuratie voor Grunt
  grunt.initConfig({
    // Configuratie voor de apiDoc-generatie
    apidoc: {
      tournament: {
        src: './src/rest',  // Dit is de map waar je API-bestanden zich bevinden
        dest: './apidoc',   // Dit is de map waar je de gegenereerde documentatie wilt opslaan
        options: {
          name: 'Tournament API with apiDoc',  // Naam van je API
          version: '1.0.0',  // Versie van de API
          description: 'API documentation for Tournament application made with Koa.',  // Beschrijving van je API
          title: 'Tournament API Documentation',  // Titel van de documentatie
          url: 'http://localhost:9000/',  // URL van de API server
          template: 'node_modules/apidoc/template',  // Standaard template voor de apiDoc
          verbose: true  // Zet op true voor gedetailleerde uitvoer in de console
        }
      }
    },

    // Configuratie voor het uitvoeren van een server met http-server
    exec: {
      startServer: {
        cmd: 'npx http-server ./apidoc -p 9000'  // Gebruik lokaal pad naar http-server
      }
    },

    // Configuratie voor het monitoren van wijzigingen in de bestanden en automatisch herladen van de documentatie
    watch: {
      apiDocs: {
        files: ['src/rest/**/*.ts', 'src/rest/**/*.js'],  // Specificeer welke bestanden je wilt volgen
        tasks: ['apidoc', 'exec:startServer'],  // Taken die uitgevoerd worden wanneer een bestand verandert
        options: {
          spawn: false, 
          livereload: true  // Zet live herladen aan (optioneel)
        }
      }
    }
  });

  // Laad de benodigde Grunt-plugins
  grunt.loadNpmTasks('grunt-apidoc');  // Voor apiDoc-generatie
  grunt.loadNpmTasks('grunt-exec');  // Voor het uitvoeren van shell-commando's
  grunt.loadNpmTasks('grunt-contrib-watch');  // Voor het monitoren van bestandswijzigingen

  // Standaard taak die uitgevoerd wordt bij het uitvoeren van "grunt"
  grunt.registerTask('default', ['apidoc', 'exec:startServer', 'watch']);
};
