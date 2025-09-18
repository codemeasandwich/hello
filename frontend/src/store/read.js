//import scribbles from "scribbles";
const contextRequire = import.meta.webpackContext(  './',
  { // Base directory for matching
    recursive: true, // Include subdirectories
     // Regex to exclude `.test` files
    regExp: /^(?!.*\/_.*\/?)(?!.*\/_.*$)(?!.*\.test\.(jsx|js)$).*\.jsx$|.*\.js$/, 
    // /^(?!.*\.test\.(jsx|js)$).*\.jsx|.*\.js$/
  });

export default contextRequire;