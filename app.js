(() => {
  const pages = [
    [
      "في كلام بقالي فترة بفكر أقولهولك…",
      "يمكن مش عارف أبدأ إزاي، بس حبيت أعمل حاجة مختلفة وأوصلّك اللي جوايا بطريقة تليق بيكي."
    ],
    [
      "يمكن إحنا قرايب، لكن الحقيقة إن كلامنا مع بعض مش كتير، ومفيش بينا تعامل قريب أوي.",
      "بس رغم كده، من فترة بدأت أحس ناحيتك بحاجة مختلفة، ومع الوقت اكتشفت إن الموضوع بالنسبالي مش مجرد إعجاب عابر."
    ],
    [
      "مش هقولك كلام كبير أو أوصفلك إحساس مش عارف أعبّر عنه كويس.",
      "كل اللي أقدر أقوله إني بقيت أشوفك بشكل مختلف، وبقيت أتمنى تكون لينا فرصة نتعرف على بعض أكتر.",
      "وحبيت أكون صريح معاكي بدل ما أفضل محتفظ بالكلام ده لنفسي."
    ],
    [
      "أنا مش بقولك الكلام ده لمجرد إني معجب بيكي وخلاص، أنا فعلًا حاسس إن نفسي أعرفك أكتر، ويكون لينا فرصة نقرب من بعض.",
      "ومش عايزك تفهمي إني مستني حاجة تحصل دلوقتي، بالعكس، أنا عارف إن لسه قدامنا وقت، ومش حابب نستعجل أي خطوة.",
      "بس حبيت تكوني عارفة إن إحساسي ناحيتك مش مجرد كلام حلو بيتقال، وإن نفسي لو ربنا أراد وكان إحساسنا متبادل، يبقى لينا حكاية حلوة مع بعض."
    ],
    [
      "أنا مش مستني منك وعد، ولا عايزك تحسي إنك مطالبة تردي بنفس إحساسي.",
      "كل اللي بتمناه إن يبقى عندنا فرصة نتعرف على بعض أكتر، ونسيب الأيام تورينا إذا كان ممكن يكون بينا حاجة جميلة."
    ],
    [
      "مش لازم نعرف من دلوقتي إيه اللي ممكن يحصل بعدين، ولا نستعجل أي حاجة.",
      "أنا بس حبيت أشاركك إحساسي، وأعرف إذا كان عندك نفس الرغبة إننا نقرب من بعض ونتعرف أكتر."
    ]
  ];
  const replies = {
    chance: "مش عارف أوصفلك أنا مبسوط قد إيه إنك حابة تدي الحكاية دي فرصة. أتمنى تكون بداية لحاجة جميلة بينا، ونخلي كل حاجة تيجي براحتها. ❤️",
    know: "ده شيء يسعدني جدًا، وأنا كمان نفسي نتعرف على بعض أكتر، ونبدأ خطوة بسيطة من غير استعجال. ❤️"
  };
  const intro = document.getElementById("intro");
  const story = document.getElementById("story");
  const envelopeWrap = document.getElementById("envelopeWrap");
  const envelope = document.getElementById("envelope");
  const introCopy = document.getElementById("introCopy");
  const startButton = document.getElementById("startButton");
  const pageText = document.getElementById("pageText");
  const pageHeading = document.getElementById("pageHeading");
  const choices = document.getElementById("choices");
  const afterChoice = document.getElementById("afterChoice");
  const nextButton = document.getElementById("nextButton");
  const storyCard = document.getElementById("storyCard");
  const musicButton = document.getElementById("musicButton");
  let currentPage = 0, visitId = null, audioCtx = null, musicTimer = null, musicOn = false, selected = false;

  const configured = window.SARAH_CONFIG &&
    !window.SARAH_CONFIG.supabaseUrl.includes("PASTE_") &&
    !window.SARAH_CONFIG.supabaseAnonKey.includes("PASTE_");
  const supabase = configured && window.supabase
    ? window.supabase.createClient(window.SARAH_CONFIG.supabaseUrl, window.SARAH_CONFIG.supabaseAnonKey)
    : null;

  async function registerVisit() {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.rpc("register_visit");
      if (!error) visitId = data;
      else console.warn("Visit tracking is not configured yet.", error.message);
    } catch (e) { console.warn(e); }
  }
  async function saveChoice(choice) {
    if (!supabase || !visitId) return;
    try {
      const { error } = await supabase.rpc("submit_response", { p_visit_id: visitId, p_choice: choice });
      if (error) console.warn("Response could not be saved.", error.message);
    } catch (e) { console.warn(e); }
  }

  function openEnvelope() {
    if (envelopeWrap.classList.contains("opening")) return;
    envelopeWrap.classList.add("opening");
    window.setTimeout(() => {
      envelopeWrap.classList.add("hidden");
      introCopy.classList.add("show");
    }, 650);
  }
  envelope.addEventListener("click", openEnvelope);
  envelope.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEnvelope(); } });

  // Original gentle ambient melody generated in-browser; no copyrighted recording is used.
  function startMusic() {
    if (musicOn) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    audioCtx = audioCtx || new AudioContext();
    audioCtx.resume();
    musicOn = true;
    const notes = [261.63,329.63,392.00,329.63,293.66,349.23,440.00,349.23,261.63,329.63,392.00,493.88];
    let i = 0;
    const play = () => {
      if (!musicOn || !audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();
      osc.type = "sine"; osc.frequency.value = notes[i % notes.length];
      filter.type = "lowpass"; filter.frequency.value = 900;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + .45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
      osc.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
      osc.start(now); osc.stop(now + 2.6);
      i++;
    };
    play(); musicTimer = window.setInterval(play, 2600);
    musicButton.innerHTML = "♫ <span>الموسيقى شغالة</span>";
    musicButton.setAttribute("aria-label","كتم الموسيقى");
  }
  function stopMusic() {
    musicOn = false;
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    if (audioCtx) audioCtx.suspend();
    musicButton.innerHTML = "♫ <span>تشغيل الموسيقى</span>";
    musicButton.setAttribute("aria-label","تشغيل الموسيقى");
  }
  musicButton.addEventListener("click", () => musicOn ? stopMusic() : startMusic());

  startButton.addEventListener("click", async () => {
    startMusic();
    intro.classList.add("hidden");
    story.classList.remove("hidden");
    await registerVisit();
    showPage(0, "forward");
  });

  function showPage(index, direction) {
    currentPage = index;
    selected = false;
    storyCard.classList.toggle("final-card", index === 5);
    pageHeading.classList.toggle("hidden", index !== 5);
    pageText.innerHTML = "";
    choices.classList.add("hidden");
    afterChoice.classList.add("hidden");
    afterChoice.textContent = "";
    nextButton.classList.toggle("hidden", index === 5);
    nextButton.innerHTML = index === 4 ? 'السؤال الأخير <span>←</span>' : 'كمّلي <span>←</span>';
    if (index === 5) pageHeading.textContent = "سؤال ليكي ❤️";
    const content = pages[index].slice();
    if (index === 5) content.unshift("تفتكري ممكن ندي الحكاية دي فرصة؟");
    content.forEach((line, i) => {
      const p = document.createElement("p");
      p.textContent = line;
      p.style.animationDelay = `${0.18 + i * 0.62}s`;
      pageText.appendChild(p);
    });
    if (index === 5) {
      choices.classList.remove("hidden");
      document.querySelectorAll(".choice-button").forEach(b => { b.disabled = false; b.style.opacity = "1"; });
    }
    storyCard.animate(
      [{opacity:0,transform:`translateX(${direction === "forward" ? "24px" : "-24px"})`},
       {opacity:1,transform:"translateX(0)"}],
      {duration:520,easing:"cubic-bezier(.2,.75,.25,1)"}
    );
  }
  nextButton.addEventListener("click", () => {
    if (currentPage < 5) showPage(currentPage + 1, "forward");
  });
  document.querySelectorAll(".choice-button").forEach(button => {
    button.addEventListener("click", async () => {
      if (selected) return;
      selected = true;
      const choice = button.dataset.choice;
      document.querySelectorAll(".choice-button").forEach(b => { b.disabled = true; b.style.opacity = b === button ? "1" : ".55"; });
      await saveChoice(choice);
      choices.classList.add("hidden");
      afterChoice.textContent = replies[choice] + "\n\nأنا سعيد إني قدرت أقولك اللي جوايا، وأتمنى تكون رسالتي وصلتلك بنفس الصدق اللي اتكتبت بيه.\n\nخدي وقتك، وخلي كل حاجة تيجي براحتها. ❤️";
      afterChoice.classList.remove("hidden");
    });
  });
})();
