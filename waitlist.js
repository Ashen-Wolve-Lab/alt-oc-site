(function () {
  var SUPABASE_URL = 'https://tveerklrgrxjbrseawte.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_ZVijZWA1WNWJ7wH43B5GCA__q8z20Ag';
  var SITE = 'https://alt-oc.app/';

  var form = document.getElementById('waitlist-form');
  var emailEl = document.getElementById('email');
  var btn = document.getElementById('join-btn');
  var msg = document.getElementById('form-msg');
  var result = document.getElementById('result');
  var statsEl = document.getElementById('stats');
  var refLink = document.getElementById('ref-link');
  var copyBtn = document.getElementById('copy-btn');

  function rpc(name, body) {
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + name, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Authorization': 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  function getRef() {
    var ref = new URLSearchParams(location.search).get('ref');
    if (ref) {
      ref = ref.trim().toUpperCase();
      try { localStorage.setItem('altoc_ref', ref); } catch (e) {}
      return ref;
    }
    try { return localStorage.getItem('altoc_ref') || null; } catch (e) { return null; }
  }
  var referredBy = getRef();

  function fmt(n) { return Number(n || 0).toLocaleString('en-US'); }

  function loadStats() {
    return rpc('get_waitlist_stats').then(function (s) {
      statsEl.textContent = fmt(s.total_count) + ' pre-registered · Now filling ' + s.current_wave_name;
      var w1 = document.getElementById('w1-remain');
      var w2 = document.getElementById('w2-remain');
      if (w1) w1.textContent = fmt(s.wave1_remaining) + ' Founders spots left';
      if (w2) w2.textContent = fmt(s.wave2_remaining) + ' spots left before Open Beta';
    }).catch(function () {
      statsEl.textContent = '';
    });
  }

  function showResult(d) {
    form.hidden = true;
    result.hidden = false;
    document.getElementById('result-kicker').textContent = d.already_registered ? "You're already on the list!" : "You're on the list!";
    document.getElementById('r-position').textContent = '#' + fmt(d.position);
    document.getElementById('r-wave').textContent = d.wave_name;
    document.getElementById('r-refs').textContent = fmt(d.referral_count);
    refLink.value = SITE + '?ref=' + encodeURIComponent(d.referral_code);
    try { localStorage.setItem('altoc_email', emailEl.value.trim().toLowerCase()); } catch (e) {}
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var email = emailEl.value.trim();
    msg.className = 'msg';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = 'Please enter a valid email address.';
      emailEl.focus();
      return;
    }
    var platformEl = form.querySelector('input[name=platform]:checked');
    var platform = platformEl ? platformEl.value : 'android';
    btn.disabled = true;
    btn.textContent = 'Joining…';
    rpc('join_waitlist', { p_email: email, p_platform: platform, p_referred_by: referredBy })
      .then(function (d) {
        if (d.error === 'invalid_email') {
          msg.textContent = 'Please enter a valid email address.';
          return;
        }
        if (d.error) throw new Error(d.error);
        showResult(d);
        loadStats();
      })
      .catch(function () {
        msg.textContent = 'Something went wrong. Please try again.';
      })
      .then(function () {
        btn.disabled = false;
        btn.textContent = 'Join the Waitlist';
      });
  });

  copyBtn.addEventListener('click', function () {
    var done = function () { copyBtn.textContent = 'Copied!'; setTimeout(function () { copyBtn.textContent = 'Copy'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(refLink.value).then(done, function () { refLink.select(); document.execCommand('copy'); done(); });
    } else {
      refLink.select(); document.execCommand('copy'); done();
    }
  });

  loadStats();
})();
