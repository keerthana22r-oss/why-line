/* Move focus to the part that changed.

   Every page is server-rendered, so a hint link, a lab step link or a check
   submit reloads the page and the browser drops focus at the top. The view
   marks one element with data-focus when the learner asked for it, and this
   file moves focus there. Without JavaScript the page still works; only the
   focus move is lost. */
(function () {
  var target = document.querySelector("[data-focus]");
  if (target && typeof target.focus === "function") {
    target.focus();
  }
})();
