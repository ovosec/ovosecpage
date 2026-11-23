

const baseUrl = "https://ovosec.com/api"
const panelApiBaseUrl = "https://shop.ovobese.com/api/v1"
const defaultRegisterUrl = "https://shop.ovobese.com/lzgnb/#/register"

function appendInviteCodeToRegisterUrl(url, inviteCode) {
  if (!url || !inviteCode) return url;
  if (url.indexOf('code=') !== -1 || url.indexOf('ovosecNb=') !== -1) {
    return url;
  }
  const sep = url.indexOf('?') !== -1 ? '&' : '?';
  return url + sep + 'code=' + encodeURIComponent(inviteCode);
}

function trackAndRedirectReferralIfNeeded() {
  try {
    if (window.__OVOSEC_REFERRAL_HANDLED__) return;
    const params = new URLSearchParams(window.location.search);
    const rawCode = (params.get('ovosecNb') || params.get('code') || '').trim();
    if (!/^[A-Za-z0-9_-]{3,32}$/.test(rawCode)) return;

    try {
      localStorage.setItem('ovosec_invite_code', rawCode);
    } catch (_) {}

    try {
      fetch(panelApiBaseUrl + '/passport/comm/pv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invite_code: rawCode }),
        keepalive: true,
        mode: 'cors'
      }).catch(function () {});
    } catch (_) {}

    window.__OVOSEC_REFERRAL_HANDLED__ = true;
    window.location.replace(appendInviteCodeToRegisterUrl(defaultRegisterUrl, rawCode));
  } catch (_) {}
}
trackAndRedirectReferralIfNeeded();


function remoteInit() {
  
  // if (parseInt(localStorage.getItem("settingTime")) && (Date.now() - parseInt(localStorage.getItem("settingTime"))) < 1000 * 60 * 3) {
  //   requestIntit(JSON.parse(localStorage.getItem("settingAll")))
  //   return
  // }
  const xhr = new XMLHttpRequest();
  xhr.open('GET', baseUrl + '/master/settingAll', true);
  xhr.onload = function () {
    if (this.status === 200) {
      try {
        var parsed = JSON.parse(this.responseText);
        if (Array.isArray(parsed)) {
          localStorage.setItem("settingTime", Date.now());
          localStorage.setItem("settingAll", this.responseText);
          requestIntit(parsed);
        }
      } catch (_) {}
    }
  };
  xhr.send();
}
remoteInit()

function loadSocialLinks() {
  const applyLinks = (data) => {
    // Update facebook links
    const fbLinks = document.querySelectorAll('.social-icon a .ti-facebook, .social-icon a i.ti-facebook');
    fbLinks.forEach(icon => {
      const link = icon.closest('a');
      if (link && data.facebook) {
        link.href = data.facebook;
      }
    });

    // Update twitter links
    const twitterLinks = document.querySelectorAll('.social-icon a .ti-twitter, .social-icon a i.ti-twitter, .social-icon a .ti-twitter-alt, .social-icon a i.ti-twitter-alt');
    twitterLinks.forEach(icon => {
      const link = icon.closest('a');
      if (link && data.twitter) {
        link.href = data.twitter;
      }
    });

    // Update instagram links
    const instaLinks = document.querySelectorAll('.social-icon a .ti-instagram, .social-icon a i.ti-instagram');
    instaLinks.forEach(icon => {
      const link = icon.closest('a');
      if (link && data.instagram) {
        link.href = data.instagram;
      }
    });

    const bindDownloadLink = (ids, url) => {
      ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
          if (!url || url.trim() === "" || url.trim() === "#") {
            el.href = "javascript:void(0)";
            el.onclick = function(e) {
              e.preventDefault();
              if (typeof Swal !== 'undefined') {
                Swal.fire({
                  title: '提示',
                  text: '即将推出，请耐心等待',
                  icon: 'info',
                  confirmButtonText: '确定'
                });
              } else {
                alert('即将推出，请耐心等待');
              }
            };
          } else {
            el.href = url;
            el.onclick = null;
          }
        }
      });
    };

    const bindDownloadMenu = (ids, title, downloads) => {
      if (!Array.isArray(downloads) || !downloads.length) return;
      ids.forEach(id => {
        const trigger = document.getElementById(id);
        if (!trigger || trigger.closest('.download-picker')) return;

        const picker = document.createElement('span');
        picker.className = 'download-picker';
        trigger.parentNode.insertBefore(picker, trigger);
        picker.appendChild(trigger);
        trigger.setAttribute('aria-haspopup', 'menu');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.addEventListener('click', event => {
          event.preventDefault();
          const open = picker.classList.toggle('is-open');
          trigger.setAttribute('aria-expanded', String(open));
        });

        const menu = document.createElement('span');
        menu.className = 'download-picker-menu';
        menu.setAttribute('role', 'menu');
        menu.innerHTML = '<strong>' + title + '</strong><small>Select the version for your device</small>';
        downloads.forEach(download => {
          const link = document.createElement('a');
          link.href = download.url;
          link.setAttribute('role', 'menuitem');
          link.innerHTML = '<span>' + download.label + '</span><small>' + (download.detail || '') + '</small>';
          menu.appendChild(link);
        });
        picker.appendChild(menu);
      });
    };

    // Update iOS links
    bindDownloadLink(['nav_ios', 'index_ios', 'index_ios_btn'], data.iosDownload);

    // Update Android links
    bindDownloadLink(['nav_android', 'index_android', 'index_android_btn'], data.androidDownload);
    bindDownloadMenu(['index_android', 'index_android_btn'], 'Download for Android', data.androidDownloads);

    // Update Windows links
    bindDownloadLink(['nav_window', 'index_window', 'index_window_btn'], data.windowDownload);
    bindDownloadMenu(['index_window', 'index_window_btn'], 'Download for Windows', data.windowDownloads);

    // Update Mac links
    bindDownloadLink(['nav_mac', 'index_mac', 'index_mac_btn'], data.macDownload);
    bindDownloadMenu(['index_mac', 'index_mac_btn'], 'Download for Mac', data.macDownloads);

    // Update Linux links
    bindDownloadLink(['nav_linux', 'index_linux', 'index_linux_btn'], data.linuxDownload);
    bindDownloadMenu(['index_linux', 'index_linux_btn'], 'Download for Linux', data.linuxDownloads);

    // Update Friend login link & Nav login links
    let savedInviteCode = '';
    try {
      savedInviteCode = (localStorage.getItem('ovosec_invite_code') || '').trim();
    } catch (_) {}
    const loginWebUrl = /^[A-Za-z0-9_-]{3,32}$/.test(savedInviteCode)
      ? appendInviteCodeToRegisterUrl(data.loginWebSize, savedInviteCode)
      : data.loginWebSize;
    bindDownloadLink(['friend_loginWbSize', 'nav_loginWebSize', 'influence_loginWbSize'], loginWebUrl);
  };

  
  fetch('/social.json')
    .then(response => {
      if (!response.ok) {
        throw new Error('Network response was not ok: ' + response.status);
      }
      return response.json();
    })
    .then(socialData => {
      console.log("social.json loaded successfully:", socialData);
      applyLinks(socialData);
    })
    .catch(error => {
      console.error("Could not fetch social.json:", error);
    });
}
loadSocialLinks();

function requestIntit(data) {

  const acc_helpWebSize = document.getElementById("acc_helpWebSize")
  acc_helpWebSize && (acc_helpWebSize.href = data.find(item => item.type === "helpWebSize")?.url)
  const parner_email = document.getElementById("parner_email")
  parner_email && (parner_email.href = data.find(item => item.type === "email")?.url)
  const parner_email2 = document.getElementById("parner_email2")
  parner_email2 && (parner_email2.href = data.find(item => item.type === "email")?.url)
  const footer_helpWebSize = document.getElementById("footer_helpWebSize")
  footer_helpWebSize && (footer_helpWebSize.href = data.find(item => item.type === "helpWebSize")?.url)
}


function supportSubmit(event) {
  event.preventDefault();
  document.getElementById('submitButton').disabled = true;
  const form = document.getElementById('support_form');
  const data = {
    name: form.querySelector('#support_name').value,
    email: form.querySelector('#support_email').value,
    device: form.querySelector('#support_device').value,
    operating: form.querySelector('#support_operating').value,
    subject: form.querySelector('#support_subject').value,
    message: form.querySelector('#support_message').value
  };
  const xhr = new XMLHttpRequest();
  xhr.open('POST', baseUrl + '/master/pushSupport', true);
  xhr.setRequestHeader('Content-Type', 'application/json');
  xhr.onload = function () {
    document.getElementById('submitButton').disabled = false;
    if (this.status === 200) {
      Swal.fire({ title: 'Success!', text: 'Submitted successfully', icon: 'success', confirmButtonText: 'confirm' })
      form.reset()
    } else {
      Swal.fire({ title: 'Error!', text: 'Submitted failed', icon: 'error', confirmButtonText: 'confirm' })
    }
  };
  xhr.onerror = function () {
    document.getElementById('submitButton').disabled = false;
    Swal.fire({ title: 'Error!', text: 'It could be a network anomaly or a server anomaly', icon: 'error', confirmButtonText: 'confirm' })
  };
  xhr.send(JSON.stringify(data));
}

function contactSubmit(event) {
  event.preventDefault();
  const submitBtn = document.getElementById('submitButton');
  submitBtn.disabled = true;
  
  const form = document.getElementById('contact_form');
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  
  fetch(form.action, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  })
  .then(response => response.json())
  .then(res => {
    if (res.success === "true" || res.success === true) {
      Swal.fire({ title: 'Success!', text: 'Submitted successfully', icon: 'success', confirmButtonText: 'confirm' });
      form.reset();
    } else {
      
      Swal.fire({ title: 'Notice', text: res.message || 'Submission failed (Please check FormSubmit configuration)', icon: 'warning', confirmButtonText: 'confirm' });
    }
  })
  .catch(error => {
    Swal.fire({ title: 'Error!', text: 'It could be a network anomaly or a server anomaly', icon: 'error', confirmButtonText: 'confirm' });
  })
  .finally(() => {
    submitBtn.disabled = false;
  });
}


function careerSubmit(event) {
  event.preventDefault();
  const submitBtn = document.getElementById('careerSubmitButton');
  submitBtn.disabled = true;
  
  const form = document.getElementById('career_form');
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  
  fetch(form.action, {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  })
  .then(response => response.json())
  .then(res => {
    if (res.success === "true" || res.success === true) {
      Swal.fire({ title: 'Success!', text: 'Application submitted successfully', icon: 'success', confirmButtonText: 'confirm' });
      form.reset();
      
      $('#android-developer').modal('hide');
    } else {
      Swal.fire({ title: 'Notice', text: res.message || 'Submission failed (Please check FormSubmit configuration)', icon: 'warning', confirmButtonText: 'confirm' });
    }
  })
  .catch(error => {
    Swal.fire({ title: 'Error!', text: 'It could be a network anomaly or a server anomaly', icon: 'error', confirmButtonText: 'confirm' });
  })
  .finally(() => {
    submitBtn.disabled = false;
  });
}

function createCareer() {
  const careerList = document.getElementById("careerList")
  if (!careerList) {
    return
  }
  const xhr = new XMLHttpRequest();
  xhr.open('GET', baseUrl + '/master/jobAll', true);
  xhr.onload = function () {
    if (this.status === 200) {
      let data = JSON.parse(this.responseText)
      let innerHTML = ""

      data.forEach(element => {
        innerHTML = innerHTML +
          `            
        <div class="job">
          <div class="content">
            <h3>${element.name}</h3>
            <p>${element.location}</p>
          </div>
          <div class="apply-button">
            <a href="#" class="btn btn-main-sm" data-toggle="modal" data-target="#android-developer">View Details</a>
            <div class="modal fade jd-modal" id="android-developer" tabindex="-1">
              <div class="modal-dialog modal-lg">
                <div class="modal-content">
                  <div class="modal-header">
                    <h5 class="modal-title">${element.name}</h5>
                    <button type="button" class="close" data-dismiss="modal"><span>&times;</span></button>
                  </div>
                  <div class="modal-body">
                    <div class="block-2">
                      <div class="title"><p>Location</p></div>
                      <div class="details"><p>${element.location}</p></div>
                    </div>
                    <div class="block-2">
                      <div class="title"><p>About You</p></div>
                      <div class="details"><p>${element.about}</p></div>
                    </div>
                    <div class="block-2">
                      <div class="title"><p>You will need to Have</p></div>
                      <div class="details"><p style="word-break: break-all;">${element.need}</p></div>
                    </div>
                    <div class="form-title">
                      <h3>Apply Now<span style="display:none" id="career_id">${element.id}</span></h3>
                    </div>
                    <form action="https://api.web3forms.com/submit" id="career_form" onsubmit="careerSubmit(event)">
                      <!-- Web3Forms Configuration -->
                      <input type="hidden" name="access_key" value="5c69d61a-df45-41a7-bc92-cdaa6e993683">
                      <input type="hidden" name="subject" value="New Career Application from OVOSEC">
                      <input type="checkbox" name="botcheck" class="hidden" style="display: none;">
                      <div class="row">
                        <div class="col-lg-6 col-md-12">
                          <input class="form-control main" type="text" name="name" placeholder="Name" required id="career_name">
                        </div>
                        <div class="col-lg-6 col-md-12">
                          <input class="form-control main" type="email" name="email" placeholder="Email Address" required id="career_email">
                        </div>
                        <div class="col-lg-6 col-md-12">
                          <input class="form-control main" type="text" name="portfolio" placeholder="Portfolio Website Link" required id="career_websiteLink">
                        </div>
                        <div class="col-lg-6 col-md-12">
                          <input class="form-control main" type="text" name="github" placeholder="Github/Stackoverflow Link" required id="career_githubLink">
                        </div>
                        <div class="col-md-12">
                          <textarea class="form-control main" name="about" rows="10" placeholder="Write Something About You" id="career_aboutYou"></textarea>
                        </div>
                        <div class="col-12 text-right">
                          <button class="btn btn-main-md" id="careerSubmitButton">Apply Now</button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        `
      });
      careerList.innerHTML = `<div class="title text-center"><h2>Job Opening</h2></div>` + innerHTML
    }
  }
  xhr.send();
}
createCareer();

if (typeof translate !== 'undefined') {
  translate.language.setLocal('english');
  translate.selectLanguageTag.show = false;
  if (translate.ignore.id.indexOf('allModalCenter') === -1) {
    translate.ignore.id.push('allModalCenter');
  }
  if (translate.ignore.class.indexOf('multi-language') === -1) {
    translate.ignore.class.push('multi-language');
  }
  translate.service.use('client.edge');

  var storedLang = localStorage.getItem('language');
  if (storedLang) {
    var activeLi = document.querySelector('.language-ul li[data-value="' + storedLang + '"]');
    if (activeLi) {
      var langText = activeLi.textContent.trim();
      var multiLangBtn = document.querySelector('.multi-language');
      if (multiLangBtn) {
        multiLangBtn.innerHTML = '<i class="ti-world"></i> ' + langText;
      }
    }
    var targetLang = storedLang === 'german' ? 'deutsch' : storedLang;
    if (targetLang === 'english') {
      translate.language.clearCacheLanguage();
    } else {
      translate.changeLanguage(targetLang);
    }
  }
}

var liElements = document.querySelectorAll('.language-ul li');

for (var i = 0; i < liElements.length; i++) {
  liElements[i].addEventListener('click', function () {
    var dataValue = this.getAttribute('data-value');
    var langText = this.textContent.trim();

    var multiLangBtn = document.querySelector('.multi-language');
    if (multiLangBtn) {
      multiLangBtn.innerHTML = '<i class="ti-world"></i> ' + langText;
    }

    if (typeof window.jQuery !== 'undefined') {
      window.jQuery('#allModalCenter').modal('hide');
    }

    localStorage.setItem('language', dataValue);
    if (typeof translate !== 'undefined') {
      if (translate.ignore.id.indexOf('allModalCenter') === -1) {
        translate.ignore.id.push('allModalCenter');
      }
      if (translate.ignore.class.indexOf('multi-language') === -1) {
        translate.ignore.class.push('multi-language');
      }
      translate.service.use('client.edge');
      var targetLang = dataValue === 'german' ? 'deutsch' : dataValue;
      var currentLang = translate.to || translate.storage.get('to') || 'english';
      if (targetLang === 'english') {
        translate.language.clearCacheLanguage();
        if (currentLang && currentLang !== 'english') {
          location.reload();
        }
      } else {
        translate.changeLanguage(targetLang);
      }
    }
  });
}



(function ($) {
  'use strict';
  // ----------------------------
  // AOS (备用初始化 - 主要使用 animation-observer.js)
  // ----------------------------
  if (typeof AOS !== 'undefined') {
    AOS.init({
      once: true,
      disable: false
    });
  }


  $(window).on('scroll', function () {
    //.Scroll to top show/hide
    var scrollToTop = $('.scroll-top-to'),
      scroll = $(window).scrollTop();
    if (scroll >= 200) {
      scrollToTop.fadeIn(200);
    } else {
      scrollToTop.fadeOut(100);
    }
  });
  // scroll-to-top
  $('.scroll-top-to').on('click', function () {
    $('body,html').animate({
      scrollTop: 0
    }, 500);
    return false;
  });

  $(document).ready(function () {

    // navbarDropdown
    if ($(window).width() < 992) {
      $('.main-nav .dropdown-toggle').on('click', function () {
        $(this).siblings('.dropdown-menu').animate({
          height: 'toggle'
        }, 300);
      });
    }

    // -----------------------------
    //  Testimonial Slider 
    // ----------------------------- 
    $('.testimonial-slider').slick({
      slidesToShow: 2,
      infinite: true,
      arrows: false,
      autoplay: true,
      autoplaySpeed: 2000,
      dots: true,
      responsive: [
        {
          breakpoint: 991,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        }
      ]
    });


    // -----------------------------
    //  Video Replace
    // -----------------------------
    $('.video-box i').click(function () {
      var video = '<iframe class="border-0" allowfullscreen src="' + $(this).attr('data-video') + '"></iframe>';
      $(this).replaceWith(video);
    });


    // -----------------------------
    //  Count Down JS
    // -----------------------------
    var syoTimer = $('#simple-timer');
    if (syoTimer) {
      $('#simple-timer').syotimer({
        year: 2023,
        month: 9,
        day: 1,
        hour: 0,
        minute: 0
      });
    }


    // -----------------------------
    //  Story Slider
    // -----------------------------
    $('.about-slider').slick({
      slidesToShow: 1,
      infinite: true,
      arrows: false,
      autoplay: true,
      autoplaySpeed: 2000,
      dots: true
    });


    // -----------------------------
    //  Quote Slider
    // -----------------------------
    $('.quote-slider').slick({
      slidesToShow: 1,
      infinite: true,
      arrows: false,
      autoplay: true,
      autoplaySpeed: 2000,
      dots: true
    });


    // -----------------------------
    //  Client Slider
    // -----------------------------
    $('.client-slider').slick({
      slidesToShow: 4,
      infinite: true,
      arrows: false,
      // autoplay: true,
      autoplaySpeed: 2000,
      dots: true,
      responsive: [
        {
          breakpoint: 0,
          settings: {
            slidesToShow: 1,
            slidesToScroll: 1
          }
        },
        {
          breakpoint: 575,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1
          }
        },
        {
          breakpoint: 767,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 2
          }
        },
        {
          breakpoint: 991,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 2
          }
        }
      ]
    });


    // scroll
    // $('.scrollTo').on('click', function (e) {
    //   e.preventDefault();
    //   var target = $(this).attr('href');
    //   $('html, body').animate({
    //     scrollTop: ($(target).offset().top)
    //   }, 500);
    // });

  });

})(jQuery);
