import type { SourceId } from "./sources";

export function story(
  link: (key: SourceId, label?: string) => string,
  view: (name: string) => string,
) {
  return `
    <div class="eyebrow">Yamaha QT50 &nbsp; / &nbsp; A short history</div>
    <h1>From the Carrot to Charleston<span>.</span></h1>
    <p class="story-lead">My 1987 Yamahopper was built for the kinds of short trips I make around Charleston today. Its story begins in Japan in the late 1970s, when Yamaha set out to make everyday motorcycling as approachable as riding a bicycle.</p>
    <section class="story-row">
      <div><div class="year">1977</div><h2>The soft-bike era</h2>
        <p>The Passol helped open up a new market in Japan for what came to be called “soft bikes.” These were small, easy-to-handle machines for people who wanted a simple way to get around town.</p>
        <p>You could step through the frame in everyday clothes. A cover kept fabric clear of the engine and drive, the clutch worked automatically and the rear brake lever sat on the handlebar.</p>
      </div>
      <figure><img src="${view("coast")}" width="1180" height="944" alt="A rider on a yellow step-through scooter above a coastal town">
        <figcaption>Inspired by the Passol S50 · AI-generated illustration</figcaption>
      </figure>
    </section>
    <section class="story-row reverse">
      <div><div class="year">1979</div><h2>Meet the Carrot</h2>
        <p>In February, the Carrot MA50 went on sale in Japan. The launch campaign showed a small green motorcycle ready for a trip to the shops, with a wire basket over the front wheel.</p>
        <p>Yamaha exported the Carrot as the QT50. The low curve of its tubular frame, automatic transmission and enclosed shaft drive are all familiar to me from my own bike.</p>
      </div>
      <figure><img src="${view("market")}" width="1180" height="944" alt="A green step-through motorcycle with a front basket outside a fruit shop">
        <figcaption>The Carrot on a trip to the shops · AI-generated illustration</figcaption>
      </figure>
    </section>
    <section class="story-row">
      <div><div class="year">1979–81</div><h2>The Yamahopper comes to America</h2>
        <p>The QT50 arrived in the United States in April 1979 as the Yamahopper. Yamaha advertised it on television for $399 and reported that high school and college students were riding it to class.</p>
        <p>By 1981, Yamaha’s American catalog offered a wire basket for the rear rack, just the place for a stack of textbooks.</p>
      </div>
      <figure><img src="${view("campus")}" width="1180" height="944" alt="A student carrying a helmet walks to class past a black motorcycle with a rear basket">
        <figcaption>A ride to class in the early 1980s · AI-generated illustration</figcaption>
      </figure>
    </section>
    <section class="story-row reverse">
      <div><div class="year">1987</div><h2>The year of my Yamaha</h2>
        <p>Yamaha built mine eight years after the US launch. What strikes me about the early catalog photos is how little the shape of the bike changed.</p>
        <p>There’s the same compact engine tucked into the step-through frame, a short saddle for one and a chrome rack behind it. On my bike, the dark blue frame stands out against the cream fenders.</p>
      </div>
      <figure><img src="${view("poster")}" width="1176" height="896" alt="Three-quarter view of my navy and cream 1987 Yamaha QT50">
        <figcaption>My 1987 QT50 · 3D model based on my photographs</figcaption>
      </figure>
    </section>
    <div class="charleston">
    <svg viewBox="0 0 340 266" class="engraving" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <defs>
       <g id="column"><path d="M-12 0H12V4H-12ZM-10 5Q-9 10-6 10L-8 89H8L6 10Q9 10 10 5ZM-8 12H8M-10 89H10V93H-10Z"/><path d="M4 14L5 87M1 16L1 87" opacity=".55"/></g>
       <g id="palm-leaf"><path d="M0 0Q24 -30 50 -6Q30 -15 0 0" fill="currentColor"/><path d="M12 -7L11 -2M18 -10L16 -3M24 -12L22 -5M30 -13L29 -6M36 -12L36 -6M41 -10L42 -5"/></g>
       <g id="palm"><path d="M-3 196Q-15 104 0 0Q-9 104 4 196Z"/>${Array.from({ length: 10 }, (_, i) => '<use href="#palm-leaf" transform="rotate(' + i * 36 + ") scale(" + (i % 2 ? 1 : 0.85) + ')"/>').join("")}</g>
      </defs>
      <circle cx="146" cy="60" r="32" fill="#e5aa67" stroke="none"/>
      <path d="M42 113L155 69L268 113H42L42 119H268V113M60 107L155 76L250 107ZM57 119H253V130H57ZM66 130H244M66 223H245M52 228H257V233H52ZM48 238H261M35 244H276M15 251H302"/>
      <path d="M133 221V160H177V221M129 156H181V160H129ZM127 155L155 144L183 155M155 161V221M140 168H149V190H140ZM161 168H170V190H161ZM98 159H112V193H98ZM198 159H212V193H198Z"/>
      ${[70, 123, 187, 240].map((x) => '<use href="#column" x="' + x + '" y="130"/>').join("")}
      <use href="#palm" transform="translate(292,68) scale(.91)"/><path d="M45 65Q51 60 58 67Q62 57 74 60M69 43Q76 41 80 47Q84 39 94 39"/>
    </svg><div class="eyebrow">Charleston &nbsp; / &nbsp; South Carolina</div><h2>Today</h2>
    <p>Nearly four decades later, my Yamahopper still does what Yamaha designed it to do. I ride it to visit friends, run errands and explore Charleston’s historic streets.</p>
    <p>Part of what I enjoy about owning an older motorcycle is keeping it going myself. Building this companion gave me a way to put my software experience to work on a bike I love riding.</p></div>
    <details class="history-sources">
      <summary>Sources &amp; Further Reading</summary>
      <dl>
        <dt>Yamaha collection</dt>
        <dd>${link("passol", "1977 Passol S50")} ${link("archive", "1979 Carrot MA50")} ${link("story", "From Carrot to QT50")}</dd>
        <dt>Yamaha News · Japan</dt>
        <dd>${link("mayCover", "Passol cover, May 1977")} ${link("febCover", "Carrot cover, February 1979")} ${link("carrotAd", "Carrot ad, p. 15")} ${link("tokyo", "Tokyo Motor Show, p. 16")}</dd>
        <dt>Yamaha in America</dt>
        <dd>${link("launch", "US launch and TV spot, 1979")} ${link("usRange", "US catalog, 1981, p. 10")}</dd>
        <dt>Charleston</dt>
        <dd>${link("city", "Market Hall on Meeting Street")}</dd>
      </dl>
      <p class="caption">Links open in a new tab. The first three scenes are contemporary AI-generated illustrations inspired by period sources.</p>
    </details>
  `;
}
