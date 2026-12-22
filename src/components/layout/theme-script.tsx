// Runs before paint so the saved theme is applied without a flash.
// The site is dark by default; light is only used if the visitor picked it.
// It also adds the tag that colours the browser bar on phones. Next would reset
// that tag on every page change, so it isn't set in the layout's viewport.
const script = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":true;document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";var m=document.createElement("meta");m.name="theme-color";m.content=d?"#111110":"#f4f1e9";document.head.appendChild(m);}catch(e){}})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
