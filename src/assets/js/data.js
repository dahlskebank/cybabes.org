/* All text the scripts need, from src/_data/cybabes/ by way of magazine/data.njk. Runs first.
   SAY("READER LEFT FOR {seconds} SECONDS", {seconds: 12}) fills in the words in braces. */
window.DATA=JSON.parse(document.getElementById("cy-data").textContent);
window.SAY=(text,words)=>text.replace(/\{(\w+)\}/g,(all,word)=>words[word]??all);
