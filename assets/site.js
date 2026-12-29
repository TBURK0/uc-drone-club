(function(){
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = document.getElementById("siteHeader");
  var menuBtn = document.getElementById("menuBtn");
  var mobileNav = document.getElementById("mobileNav");
  var lastY = window.scrollY || 0;

  if(menuBtn && mobileNav){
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
  }

  function onScroll(){
    if(!header) return;
    var y = window.scrollY || 0;
    header.classList.toggle("scrolled", y > 40);
    if(y > 160 && y > lastY + 4 && !(mobileNav && mobileNav.classList.contains("open"))){
      header.classList.add("hidden");
    } else if(y < lastY - 4 || y < 80){
      header.classList.remove("hidden");
    }
    lastY = y;
  }
  window.addEventListener("scroll", onScroll, {passive:true});
  onScroll();

  var FORM_ENDPOINT = "https://formsubmit.co/ajax/ucdroneclub@gmail.com";
  var subscribeForm = document.getElementById("subscribeForm");
  if(subscribeForm){
    subscribeForm.addEventListener("submit", function(e){
      e.preventDefault();
      var emailEl = document.getElementById("subscribeEmail");
      var note = document.getElementById("subscribeNote");
      var email = (emailEl && emailEl.value || "").trim();
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        if(note) note.textContent = "Add a valid email address to continue";
        return;
      }
      if(note) note.textContent = "Sending…";
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {"Content-Type":"application/json","Accept":"application/json"},
        body: JSON.stringify({
          email: email,
          _subject: "New email subscriber",
          _template: "table",
          _captcha: "false",
          _honey: "",
          list: "club-updates"
        })
      }).then(function(res){ return res.json().catch(function(){ return {}; }).then(function(body){ return {res:res, body:body}; }); })
      .then(function(out){
        var ok = out.res.ok && out.body.success !== false && out.body.success !== "false";
        if(!ok) throw new Error(out.body.message || "Subscribe failed");
        if(note) note.textContent = "You are on the list. Watch your inbox for club updates.";
        subscribeForm.reset();
      }).catch(function(err){
        if(note) note.textContent = "Could not subscribe right now. Email ucdroneclub@gmail.com instead.";
        console.warn(err);
      });
    });
  }
})();
