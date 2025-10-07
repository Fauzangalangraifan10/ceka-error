// src/scripts/utils/view-transition.js
function startViewTransition(callback) {
    if (!document.startViewTransition) {
      callback();
      return;
    }
    document.startViewTransition(callback);
  }
  
  export { startViewTransition };