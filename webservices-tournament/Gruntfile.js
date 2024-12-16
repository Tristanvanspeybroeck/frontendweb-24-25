module.exports = function(grunt) {
  // Load the grunt-apidoc and grunt-contrib-connect plugins
  grunt.loadNpmTasks('grunt-apidoc');
  grunt.loadNpmTasks('grunt-contrib-connect');

  // Project configuration
  grunt.initConfig({
    apidoc: {
      myapi: {
        src: 'src/rest',  // The directory where your source files are located
        dest: 'apidoc/',  // The output folder where the docs will be generated
        options: {
          // Optional: specify a template if needed
          template: 'node_modules/grunt-apidoc/template', 
        }
      }
    },
    connect: {
      server: {
        options: {
          port: 9000,
          base: 'apidoc',  // Set the base directory to where the docs are generated
          keepalive: true  // Keep the server running
        }
      }
    }
  });

  // Register the default task
  grunt.registerTask('default', ['apidoc', 'connect']);
};
