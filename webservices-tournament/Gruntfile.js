// eslint-disable-next-line no-undef
module.exports = function(grunt) {
  grunt.initConfig({
    // Configuratie voor de apiDoc-generatie
    apidoc: {
      tournament: {
        src: './src/rest',  // Map waar je API-bestanden zich bevinden
        dest: './apidoc',   // Map waar je de gegenereerde documentatie wilt opslaan
        options: {
          name: 'Tournament API with apiDoc',
          version: '1.0.0',
          description: 'API documentation for Tournament application made with Koa.',
          title: 'Tournament API Documentation',
          url: 'http://localhost:9000/',
          template: 'node_modules/apidoc/template',
          verbose: true
        }
      }
    },

    // Configuratie voor het uitvoeren van een server met http-server
    exec: {
      startServer: {
        cmd: 'npx http-server ./apidoc -p 9000'  // Gebruik lokaal pad naar http-server
      },
      restartServer: {
        cmd: 'npx http-server ./apidoc -p 9000 --reload'  // Gebruik de --reload optie om de server automatisch opnieuw op te starten
      }
    },

    // Configuratie voor het monitoren van wijzigingen in de bestanden en automatisch herladen van de documentatie
    watch: {
      apiDocs: {
        files: ['./src/rest/**/*.ts'],  // Watch .ts bestanden in de src/rest map
        tasks: ['apidoc', 'exec:restartServer'],  // Genereer API-docs en herstart de server
        options: {
          spawn: false,        // Voorkomt dat er meerdere processen tegelijk draaien
          livereload: true,    // Zorgt voor live herladen van je browser
          interrupt: true      // Onderbreekt de vorige taak als er een nieuwe wijziging is
        }
      }
    },

    // Configuratie voor de connect server (voor de server met Grunt)
    connect: {
      server: {
        options: {
          port: 9000,             // Poort waarop de server draait
          base: './apidoc',       // Directory voor de server is de gegenereerde apidoc map
          keepalive: true,        // Houd de server draaien
          open: true,             // Open de browser automatisch bij het starten van de server
          livereload: true        // Zet live reload aan voor automatische herlaadbaarheid
        }
      }
    }
  });

  // Laad de benodigde Grunt-plugins
  grunt.loadNpmTasks('grunt-apidoc');  // Voor apiDoc-generatie
  grunt.loadNpmTasks('grunt-exec');    // Voor het uitvoeren van shell-commando's
  grunt.loadNpmTasks('grunt-contrib-watch');  // Voor het monitoren van bestandswijzigingen
  grunt.loadNpmTasks('grunt-contrib-connect');  // Voor het starten van de server

  // Standaard taak die uitgevoerd wordt bij het uitvoeren van "grunt"
  grunt.registerTask('default', ['apidoc', 'connect:server', 'watch']);
};
