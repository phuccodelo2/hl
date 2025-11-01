/* Halloween Surprise app
   - Mở bất ngờ -> chuyển trạng thái: remove spooky, show sweet confetti + letter + image (editable)
   - Scare button -> rung, show random gif/text; repeated "scare" count can be used for webhook (not included)
   - Floating bats/pumpkins and floating hearts are created automatically
   - Tùy chỉnh: change SURPRISE_URL, SURPRISE_IMAGE, array SCARYS
*/

const SURPRISE_URL = ""; // nếu muốn mở link khác khi mở "Mở bất ngờ", để rỗng để không redirect
const SURPRISE_IMAGE = "https://files.catbox.moe/47cm8u.jpeg"; // ảnh to giữa (catbox)
const SCARYS = [
  { img: "https://files.catbox.moe/7g6g4o.gif", text: "Ôi ghê quá 😱" },
  { img: "https://files.catbox.moe/e7t3en.gif", text: "hù" },
  { img: "https://files.catbox.moe/tpoxd7.jpg", text: "Anh giỡn thui iuem nò" }
];

document.addEventListener("DOMContentLoaded", () => {
  const spookyLayer = document.getElementById("spookyLayer");
  const sweetLayer = document.getElementById("sweetLayer");
  const openBtn = document.getElementById("openBtn");
  const scareBtn = document.getElementById("scareBtn");
  const result = document.getElementById("result");
  const surpriseImg = document.getElementById("surpriseImg");
  const surpriseTitle = document.getElementById("surpriseTitle");
  const letterBody = document.getElementById("letterBody");
  const moreBtn = document.getElementById("moreBtn");
  const closeLetter = document.getElementById("closeLetter");

  // load surprise image
  surpriseImg.src = SURPRISE_IMAGE;

  // spawn spooky decorations: bats + pumpkins (loop)
  function spawnSpooky() {
    // occasional bat
    if(Math.random() < 0.6) {
      const bat = document.createElement("div");
      bat.className = "floating-bat";
      bat.style.left = (-10 + Math.random()*10) + "vw";
      bat.style.top = (10 + Math.random()*60) + "vh";
      bat.style.fontSize = (18 + Math.random()*36) + "px";
      bat.style.opacity = 0;
      bat.textContent = "🦇";
      spookyLayer.appendChild(bat);
      const dur = 4200 + Math.random()*3800;
      bat.style.transition = `transform ${dur}ms linear, opacity 600ms`;
      requestAnimationFrame(()=> {
        bat.style.opacity = 1;
        bat.style.transform = `translateX(${120 + Math.random()*40}vw) translateY(${Math.random()*-20}vh) rotate(${Math.random()*40 - 20}deg)`;
      });
      setTimeout(()=> bat.remove(), dur + 600);
    }
    // occasional pumpkin drifting
    if(Math.random() < 0.45) {
      const p = document.createElement("div");
      p.className = "floating-pumpkin";
      p.style.left = (Math.random()*90) + "vw";
      p.style.top = (70 + Math.random()*18) + "vh";
      p.textContent = "🎃";
      p.style.fontSize = (26 + Math.random()*26) + "px";
      p.style.opacity = 0.9;
      spookyLayer.appendChild(p);
      const ty = 6 + Math.random()*12;
      p.style.transition = `transform ${6000 + Math.random()*6000}ms ease-in-out`;
      requestAnimationFrame(()=> {
        p.style.transform = `translateY(-${ty}vh) translateX(${Math.random()*8 - 4}vw)`;
      });
      setTimeout(()=> p.remove(), 9000 + Math.random()*7000);
    }

    // schedule next spawn
    setTimeout(spawnSpooky, 700 + Math.random()*900);
  }
  spawnSpooky();

  // spawn sweet hearts (hidden until open) behind sweetLayer but can run regardless
  function spawnHearts(){
    const h = document.createElement("div");
    h.className = "float-heart";
    h.style.left = (10 + Math.random()*80) + "vw";
    h.style.top = (10 + Math.random()*70) + "vh";
    h.style.opacity = 0;
    h.style.fontSize = (12 + Math.random()*20) + "px";
    h.textContent = "💗";
    sweetLayer.appendChild(h);
    const dur = 3000;
    h.style.transition = `transform ${dur}ms ease, opacity ${dur}ms ease`;
    requestAnimationFrame(()=> {
      h.style.opacity = 1;
      h.style.transform = `translateY(-40px) scale(1.05)`;
      h.style.opacity = 0;
    });
    setTimeout(()=> h.remove(), dur + 50);
    setTimeout(spawnHearts, 600 + Math.random()*800);
  }
  spawnHearts();

  // small confetti burst (used on reveal)
  function confettiBurst(count = 40) {
    for(let i=0;i<count;i++){
      const c = document.createElement("div");
      c.className = "confetti";
      c.style.left = (50 + (Math.random()*60 - 30)) + "%";
      c.style.top = (40 + (Math.random()*20 - 10)) + "%";
      c.style.background = `hsl(${Math.random()*360}deg 80% 65%)`;
      c.style.transform = `translateY(0) rotate(${Math.random()*360}deg)`;
      c.style.opacity = 1;
      sweetLayer.appendChild(c);
      const dx = (Math.random()*160 - 80);
      const dy = (Math.random()*240 + 60);
      const rot = (Math.random()*720 - 360);
      const dur = 800 + Math.random()*900;
      c.style.transition = `transform ${dur}ms cubic-bezier(.2,.7,.2,1), opacity ${dur}ms`;
      requestAnimationFrame(()=> {
        c.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg)`;
        c.style.opacity = 0;
      });
      setTimeout(()=> c.remove(), dur+60);
    }
  }

  // open (reveal sweet surprise)
  openBtn.addEventListener("click", () => {
    // small press animation
    openBtn.disabled = true;
    openBtn.style.transform = "scale(.98)";
    setTimeout(()=> {
      // if SURPRISE_URL set, redirect there, else reveal in-page
      if(SURPRISE_URL && SURPRISE_URL.trim().length > 6){
        window.location.href = SURPRISE_URL;
        return;
      }

      // remove spooky layer elements quickly
      spookyLayer.innerHTML = "";

      // show result area
      result.classList.remove("hidden");

      // confetti + hearts
      confettiBurst(60);

      // sweet hearts raining gently
      for(let i=0;i<12;i++){
        setTimeout(()=> spawnSimpleHeart(), i*160);
      }

      // update letter text, can be customized or loaded from remote
      surpriseTitle.textContent = "Bất ngờ cho em ";
      letterBody.innerHTML = `
        <p>Gửi em yêu,</p>
        <p>Hôm nay là đêm Halloween, nhưng điều anh muốn tặng em là niềm vui và nụ cười. Em là ánh sáng trong đêm tối, là kẹo ngọt giữa những điều rùng rợn.</p>
        <p>Chúc em mãi hạnh phúc, cười tươi và luôn được yêu thương. Anh luôn ở đây, nhớ em, thương em và muốn em hạnh phúc.</p>
        <p>Yêu em rất nhiều. — <strong>Anh</strong></p>
      `;

      // gentle zoom for surprise image
      surpriseImg.style.transform = "scale(0.94) rotate(-2deg)";
      setTimeout(()=> {
        surpriseImg.style.transition = "transform 500ms ease";
        surpriseImg.style.transform = "scale(1) rotate(0)";
      }, 90);

    }, 220);
  });

  // spawn a simple heart (used in reveal)
  function spawnSimpleHeart(){
    const h = document.createElement("div");
    h.className = "float-heart";
    h.textContent = "💗";
    h.style.left = (35 + Math.random()*30) + "%";
    h.style.top = (50 + Math.random()*25) + "vh";
    h.style.fontSize = (14 + Math.random()*18) + "px";
    sweetLayer.appendChild(h);
    const dur = 2200 + Math.random()*800;
    h.style.transition = `transform ${dur}ms ease, opacity ${dur}ms ease`;
    requestAnimationFrame(()=> {
      h.style.transform = `translateY(-140px) scale(${1+Math.random()*.2})`;
      h.style.opacity = 0;
    });
    setTimeout(()=> h.remove(), dur+100);
  }

  // scare button: shake and show random gif/text from SCARYS
  let scareCount = 0;
  scareBtn.addEventListener("click", ()=>{
    scareCount++;
    // shake root
    document.body.style.animation = "shake .7s";
    setTimeout(()=> document.body.style.animation = "", 720);

    // pick random scary item
    const idx = (scareCount-1) % SCARYS.length;
    const item = SCARYS[idx];
    // show quick modal-like surprise (reuse result area)
    result.classList.remove("hidden");
    surpriseImg.src = item.img;
    surpriseTitle.textContent = "Ủa ơi!";
    letterBody.innerHTML = `<p style="font-weight:700">${item.text}</p><p>Thử lại lần nữa nhé </p>`;
    // small confetti but darker
    confettiBurst(18);
  });

  // letter controls (if present)
  const more = document.getElementById("moreBtn");
  const closeL = document.getElementById("closeLetter");
  if(more){
    more.addEventListener("click", ()=> {
      letterBody.scrollTop = letterBody.scrollHeight;
    });
  }
  if(closeL){
    closeL.addEventListener("click", ()=> {
      result.classList.add("hidden");
    });
  }

  // accessibility: keyboard Y/N
  document.addEventListener("keydown", (e)=>{
    if(e.key.toLowerCase() === "y") openBtn.click();
    if(e.key.toLowerCase() === "n") scareBtn.click();
  });

});