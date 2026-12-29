
(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- live roman date ---------- */
  function roman(n){
    var table = [[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];
    var out = "";
    table.forEach(function(pair){ while(n >= pair[0]){ out += pair[1]; n -= pair[0]; } });
    return out;
  }
  var now = new Date();
  var romanDate = document.getElementById("romanDate");
  if(romanDate) romanDate.textContent =
    roman(now.getDate()) + " · " + roman(now.getMonth()+1) + " · " + roman(now.getFullYear());

  /* ---------- hero letter stagger ---------- */
  var delay = 0.45;
  document.querySelectorAll("[data-letters]").forEach(function(line){
    var text = line.textContent;
    line.textContent = "";
    text.split("").forEach(function(ch){
      var s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch === " " ? "\u00A0" : ch;
      s.style.animationDelay = delay.toFixed(2) + "s";
      delay += 0.032;
      line.appendChild(s);
    });
  });

  /* ---------- ticker, duplicated for a seamless loop ---------- */
  var base = window.__UC_SITE_BASE__ || "/";
  var items = [
    ["Hackathon March 5–7, 2027", base + "hackathon/#signup"],
    ["Signup open now", base + "hackathon/#signup"],
    ["Tech Mixer March 2027", "https://discord.gg/J2ZNQ5EWn"],
    ["Drone Comp April 2027", "https://discord.gg/J2ZNQ5EWn"],
    ["Join the Discord", "https://discord.gg/J2ZNQ5EWn"]
  ];
  var group = '<div class="ticker-group">' + items.concat(items).map(function(it){
    return '<span class="ticker-item">' + it[0] + ' <span aria-hidden="true">↗</span></span>';
  }).join("") + "</div>";
  var tickerTrack = document.getElementById("tickerTrack");
  if(tickerTrack) tickerTrack.innerHTML = group + group;

  /* ---------- split scrub words and CTA letters ---------- */
  var scrubBlocks = [];
  document.querySelectorAll("[data-scrub]").forEach(function(el){
    var words = el.textContent.trim().split(/\s+/);
    var numbers = el.hasAttribute("data-numbers");
    el.textContent = "";
    var spans = words.map(function(word, i){
      var s = document.createElement("span");
      s.className = "w" + (numbers && /^[0-9]/.test(word) ? " num" : "");
      s.textContent = word;
      el.appendChild(s);
      if(i < words.length-1) el.appendChild(document.createTextNode(" "));
      return s;
    });
    scrubBlocks.push({el:el, spans:spans, numbers:numbers});
  });

  var ctaTitle = document.getElementById("ctaTitle");
  var ctaLetters = [];
  if(ctaTitle)(function(){
    var text = ctaTitle.textContent;
    ctaTitle.textContent = "";
    text.split("").forEach(function(ch){
      var s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch === " " ? "\u00A0" : ch;
      ctaTitle.appendChild(s);
      ctaLetters.push(s);
    });
  })();

  /* ---------- header hide/show, menu, arrow ---------- */
  var header = document.getElementById("siteHeader");
  var lastY = window.scrollY;
  var menuBtn = document.getElementById("menuBtn");
  var mobileNav = document.getElementById("mobileNav");
  menuBtn.addEventListener("click", function(){
    var open = mobileNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.textContent = open ? "Close" : "Menu";
  });
  mobileNav.querySelectorAll("a").forEach(function(a){
    a.addEventListener("click", function(){
      mobileNav.classList.remove("open");
      menuBtn.setAttribute("aria-expanded","false");
      menuBtn.textContent = "Menu";
    });
  });
  var scrollArrow = document.getElementById("scrollArrow");
  if(scrollArrow){
    scrollArrow.addEventListener("click", function(){
      var tracks = document.getElementById("tracks");
      if(tracks) tracks.scrollIntoView({behavior: reduced ? "auto" : "smooth"});
    });
  }

  /* ---------- scroll scrub engine, fully reversible ---------- */
  var hairlines = Array.prototype.slice.call(document.querySelectorAll(".event-row .hairline"));
  var driftEls = Array.prototype.slice.call(document.querySelectorAll("[data-drift]"));
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var GREY = [201,201,201], INK = [17,17,17], ACCENT = [122,12,20];

  function clamp01(v){ return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b, t){
    return "rgb(" + Math.round(a[0]+(b[0]-a[0])*t) + "," +
                    Math.round(a[1]+(b[1]-a[1])*t) + "," +
                    Math.round(a[2]+(b[2]-a[2])*t) + ")";
  }
  /* progress: 0 when element top hits 80% of viewport, 1 at 30% */
  function progressOf(el){
    var rect = el.getBoundingClientRect();
    var vh = window.innerHeight;
    return clamp01((vh*0.8 - rect.top) / (vh*0.5));
  }

  function render(){
    var y = window.scrollY;
    header.classList.toggle("scrolled", y > 40);
    if(y > 160 && y > lastY + 4 && !mobileNav.classList.contains("open")){
      header.classList.add("hidden");
    } else if(y < lastY - 4 || y <= 160){
      header.classList.remove("hidden");
    }
    lastY = y;

    scrubBlocks.forEach(function(block){
      var p = progressOf(block.el);
      var n = block.spans.length;
      block.spans.forEach(function(span, i){
        var local = clamp01(p * n - i);
        var target = (block.numbers && span.classList.contains("num")) ? ACCENT : INK;
        span.style.color = mix(GREY, target, local);
      });
    });

    var cp = progressOf(ctaTitle);
    ctaLetters.forEach(function(span, i){
      var local = clamp01(cp * ctaLetters.length - i);
      span.style.opacity = (0.22 + 0.78*local).toFixed(3);
    });

    hairlines.forEach(function(line){
      line.style.transform = "scaleX(" + progressOf(line.parentElement).toFixed(3) + ")";
    });

    if(!reduced){
      driftEls.forEach(function(el){
        var rect = el.getBoundingClientRect();
        var vh = window.innerHeight;
        var p = clamp01((vh - rect.top) / (vh + rect.height));
        var dir = parseFloat(el.getAttribute("data-drift"));
        el.style.transform = "translateX(" + ((p - .5) * 90 * dir).toFixed(1) + "px)";
      });
      parallaxEls.forEach(function(el){
        var rect = el.getBoundingClientRect();
        var vh = window.innerHeight;
        var p = clamp01((vh - rect.top) / (vh + rect.height));
        var amt = parseFloat(el.getAttribute("data-parallax"));
        el.style.transform = "rotate(-4deg) translateY(" + ((p - .5) * vh * amt).toFixed(1) + "px)";
      });
    }
  }

  var ticking = false;
  function onScroll(){
    if(!ticking){
      ticking = true;
      requestAnimationFrame(function(){ render(); ticking = false; });
    }
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  window.addEventListener("resize", onScroll);
  render();


  })();
