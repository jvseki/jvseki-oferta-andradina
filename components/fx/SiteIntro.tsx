import { ChromeJ } from "@/components/hero/ChromeJ";
import "@/styles/intro.css";

const STEPS = ["banco", "api", "telas", "deploy"];

/**
 * Abertura da home: o J é traçado enquanto "banco → api → telas → deploy"
 * acende, o cromo preenche, um reflexo atravessa e dois painéis abrem.
 *
 * Roda em CSS + este script inline, sem esperar o React: começa no primeiro
 * paint. Sem JS, com reduced-motion ou já vista nesta aba, nem aparece.
 * Clique, tecla, toque ou rolagem pulam na hora.
 */
const BOOT = `(function(){
var d=document.documentElement,k="jv-intro-seen",w=window,t=[];
function off(){d.setAttribute("data-intro","off");w.__jvIntroHold=false}
try{
if(sessionStorage.getItem(k)||matchMedia("(prefers-reduced-motion: reduce)").matches){off();return}
sessionStorage.setItem(k,"1");
w.__jvIntroHold=true;d.setAttribute("data-intro","on");
var ev=["pointerdown","keydown","wheel","touchmove"];
function clean(){ev.forEach(function(e){removeEventListener(e,skip)})}
function reveal(){w.__jvIntroHold=false;if(d.getAttribute("data-intro")==="on")d.setAttribute("data-intro","reveal")}
function end(){clean();d.setAttribute("data-intro","off")}
function skip(){clean();t.forEach(clearTimeout);w.__jvIntroHold=false;d.setAttribute("data-intro","skip");setTimeout(function(){d.setAttribute("data-intro","off")},280)}
ev.forEach(function(e){addEventListener(e,skip,{passive:true})});
t.push(setTimeout(reveal,1950));t.push(setTimeout(end,3050));
}catch(e){off()}
})();`;

export function SiteIntro() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      <div className="jv-intro" aria-hidden="true">
        <div className="jv-intro__panel jv-intro__panel--top" />
        <div className="jv-intro__panel jv-intro__panel--bottom" />
        <div className="jv-intro__stage">
          <ChromeJ id="intro-j" className="jv-intro__j" />
          <div className="jv-intro__meta">
            <ol className="jv-intro__steps">
              {STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="jv-intro__bar">
              <span />
            </div>
            <p className="jv-intro__brand">
              JVSEKI <span>DEV</span>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
