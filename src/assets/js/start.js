/* Runs last: opens the 404 or 403 card if the address asks for it. */
(function(){
"use strict";
const CY=window.CY,{showErr}=CY;
const byHash=()=>{const m=location.hash.match(/^#(404|403)$/);if(m)showErr(m[1])};addEventListener("hashchange",byHash);byHash();
/* /404.html and /403.html are this same page, opened on the error (src/404.njk, src/403.njk) */
if(document.documentElement.dataset.error)showErr(document.documentElement.dataset.error);
})();
