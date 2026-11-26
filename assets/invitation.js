/* Populate the invitation before the animation code measures the text and artwork. */
(() => {
  'use strict';
  const settings = JSON.parse(document.getElementById('invitation-settings').textContent);
  const page = document.getElementById('siyaram-invitation');
  const find = (selector, parent = page) => parent.querySelector(selector);
  const setText = (selector, value, parent = page) => { find(selector, parent).textContent = value; };
  const { wedding, events } = settings;
  const venues = settings.venues || { default: settings.venue };
  const defaultVenue = Object.keys(venues)[0];
  const venueId = event => event.venue || defaultVenue;
  const sides = settings.hostSide === 'groom' ? ['groom', 'bride'] : ['bride', 'groom'];
  const names = sides.map(side => settings[side].name).join(' & ');
  const pendingVenue = 'Venue to be announced';
  const hostname = location.hostname;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(hostname)
    || /^(?:192\.168\.|10\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/.test(hostname)
    || hostname.endsWith('.local');
  const invitationURL = !local && ['http:', 'https:'].includes(location.protocol)
    ? location.origin + location.pathname : '';
  const dateFormat = { day: 'numeric', month: 'short', year: 'numeric' };
  const dateParts = new Intl.DateTimeFormat('en-GB', { ...dateFormat, timeZone: wedding.timeZone });
  const civilParts = new Intl.DateTimeFormat('en-GB', { ...dateFormat, timeZone: 'UTC' });
  const clock = new Intl.DateTimeFormat('en-US', {
    timeZone: wedding.timeZone, hour: 'numeric', minute: '2-digit', hour12: true
  });
  const parts = (date, formatter = dateParts) =>
    Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));

  document.title = names;
  document.querySelector('meta[name="description"]').content = 'The wedding invitation of ' + names + '.';
  sides.forEach((side, index) => {
    const person = settings[side];
    const position = index === 0 ? 'first' : 'second';
    const heading = find('.siyaram-hero__name--' + position);
    heading.dataset.field = side + '.shortName';
    heading.textContent = person.shortName || person.name;
    const fullName = find('.siyaram-details__name--' + position);
    fullName.dataset.field = side + '.name';
    fullName.textContent = person.name;
    const parents = find('.siyaram-details__parents--' + position);
    parents.replaceChildren();
    person.parents.filter(Boolean).forEach((name, index) => {
      if (index) parents.append(' & ');
      const span = document.createElement('span');
      span.className = 'iu-nm';
      span.textContent = name;
      parents.append(span);
    });
    const next = parents.nextElementSibling;
    const elders = next?.classList.contains('siyaram-details__elders') ? next : document.createElement('p');
    if (person.elders) {
      elders.className = 'siyaram-details__elders';
      elders.textContent = person.elders;
      parents.after(elders);
    } else {
      elders.remove();
    }
  });
  const fromGroom = sides[0] === 'groom';
  setText('.siyaram-details__line', 'With the blessings of our elders, we invite you to celebrate the wedding of our ' + (fromGroom ? 'son' : 'daughter'));
  setText('.siyaram-details__label', fromGroom ? 'Beloved daughter of' : 'Beloved son of');
  const date = parts(new Date(wedding.startsAt));
  setText('[data-field="wedding.dateNum"]', date.day);
  setText('[data-field="wedding.month"]', date.month.toUpperCase());
  setText('[data-field="wedding.year"]', date.year);
  setText('[data-field="wedding.saveDateMsg"]', wedding.saveTheDate);
  setText('[data-field="wedding.blessingText"]', wedding.message);
  find('[data-siyaram-date]').dataset.siyaramDate = wedding.startsAt;
  const hashtag = wedding.hashtag || ('#' + sides.map(side => settings[side].shortName || settings[side].name).join('Weds')).replace(/\s+/g, '');
  const tag = find('.siyaram-hashtag__pill');
  tag.dataset.siyaramCopy = hashtag;
  setText('span', hashtag, tag);

  const addressOf = venue => [venue.name, venue.address].filter(Boolean).join(', ');
  function directions(link, url) {
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  }
  const venueList = find('.siyaram-venues');
  const venueTemplate = find('.siyaram-venue__card', venueList);
  const venueCards = Object.entries(venues).map(([id, venue]) => {
    const card = venueTemplate.cloneNode(true);
    const roles = events.filter(event => venueId(event) === id).map(event => event.name).join(' · ');
    setText('.siyaram-venue__name', venue.name || roles, card);
    const role = find('.siyaram-venue__role', card);
    role.textContent = venue.name ? roles : '';
    role.hidden = !role.textContent;
    const address = find('.siyaram-venue__address', card);
    address.textContent = venue.address || (venue.name ? '' : pendingVenue + '.');
    address.hidden = !address.textContent;
    const stay = find('.venue-stay', card);
    stay.textContent = venue.stayNote || '';
    stay.hidden = !stay.textContent;
    const copy = find('.siyaram-venue__copy', card);
    copy.hidden = !addressOf(venue);
    if (copy.hidden) copy.removeAttribute('data-siyaram-copy');
    else copy.dataset.siyaramCopy = addressOf(venue);
    directions(find('.siyaram-venue__directions', card), venue.mapUrl);
    find('.siyaram-venue__actions', card).hidden = !venue.mapUrl && copy.hidden;
    return card;
  });
  venueList.replaceChildren(...venueCards);
  page.dataset.siyaramVenues = String(venueCards.length);
  const wishes = settings.familyWishes;
  find('.family-note').hidden = !wishes;
  if (wishes) {
    setText('.family-note__opening', wishes.opening);
    if (Array.isArray(wishes.families)) {
      const items = wishes.families.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      });
      find('.family-note__list').replaceChildren(...items);
    } else {
      setText('.family-note__names', wishes.families);
    }
  }

  function ordinal(day) {
    const n = Number(day);
    if (n % 100 >= 11 && n % 100 <= 13) return day + 'th';
    return day + (['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  }
  const utcStamp = value => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  function icalText(value) {
    return String(value).replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
  }
  function foldLine(line) {
    const encoder = new TextEncoder();
    let output = '', length = 0;
    for (const ch of line) {
      const count = encoder.encode(ch).length;
      if (length + count > 75) { output += '\r\n '; length = 1; }
      output += ch;
      length += count;
    }
    return output;
  }
  function calendarLinks(card, event, start, venue, index) {
    // A date-only calendar entry saves the cocktail evening without inventing a start time.
    const allDay = Boolean(event.date);
    const duration = event.durationMinutes;
    let end = null;
    if (allDay) end = new Date(start.getTime() + 86400000);
    else if (duration > 0) end = new Date(start.getTime() + duration * 60000);
    const stamp = allDay ? date => date.toISOString().slice(0, 10).replace(/-/g, '') : utcStamp;
    const from = stamp(start);
    const to = end ? stamp(end) : from;
    const where = addressOf(venue) || pendingVenue;
    const summary = [event.name, event.timeLabel, names].filter(Boolean).join(' · ');
    const note = [
      names,
      allDay && event.timeText ? event.timeText + ' celebration. Exact start time to be confirmed.' : '',
      event.timeLabel ? event.timeLabel + ' at ' + clock.format(start) + '.' : '',
      venue.mapUrl, invitationURL
    ].filter(Boolean).join('\n');
    const google = new URL('https://calendar.google.com/calendar/render');
    google.search = new URLSearchParams({
      action: 'TEMPLATE', text: summary, dates: from + '/' + to,
      ctz: wedding.timeZone, details: note, location: where
    });
    const outlook = new URL('https://outlook.live.com/calendar/0/deeplink/compose');
    outlook.search = new URLSearchParams({
      path: '/calendar/action/compose', rru: 'addevent', subject: summary,
      startdt: allDay ? event.date : start.toISOString(), body: note, location: where
    });
    if (allDay) outlook.searchParams.set('allday', 'true');
    if (end) outlook.searchParams.set('enddt', allDay ? end.toISOString().slice(0, 10) : end.toISOString());
    find('[data-calendar="google"]', card).href = google.href;
    find('[data-calendar="outlook"]', card).href = outlook.href;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//InviteUtsav//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + from + '-' + index + '-' + encodeURIComponent(names) + '@inviteutsav.com',
      'DTSTAMP:' + utcStamp(Date.now()), (allDay ? 'DTSTART;VALUE=DATE:' : 'DTSTART:') + from,
      end ? (allDay ? 'DTEND;VALUE=DATE:' : 'DTEND:') + to : '',
      'SUMMARY:' + icalText(summary), 'LOCATION:' + icalText(where),
      'DESCRIPTION:' + icalText(note), 'END:VEVENT', 'END:VCALENDAR'
    ].filter(Boolean).map(foldLine).join('\r\n') + '\r\n';
    const file = find('[data-calendar="ical"]', card);
    file.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
    file.download = event.name.replace(/[\\/:*?"<>|]/g, '-') + '.ics';
  }
  const list = find('.siyaram-events');
  const templates = [...list.children].slice(0, 2);
  const cards = document.createDocumentFragment();
  events.forEach((event, index) => {
    const card = templates[index % templates.length].cloneNode(true);
    const venue = venues[venueId(event)];
    const start = new Date(event.date ? event.date + 'T00:00:00Z' : event.startsAt || wedding.startsAt);
    const d = parts(start, event.date ? civilParts : dateParts);
    card.dataset.siyaramDelay = String(Math.min(3, Math.floor(index / 2)) * 120);
    setText('.siyaram-event__date', ordinal(d.day) + ' ' + d.month + ' ' + d.year, card);
    setText('.siyaram-event__title', event.name, card);
    const time = event.date ? (event.timeText || 'Time to be confirmed') : clock.format(start).replace(/\s+/g, ' ');
    setText('.siyaram-event__time', event.timeLabel ? event.timeLabel + ' · ' + time : time, card);
    setText('.siyaram-event__place', venue.name || pendingVenue, card);
    const address = find('.siyaram-event__address', card);
    address.textContent = venue.address || '';
    address.hidden = !address.textContent;
    directions(find('.siyaram-event__directions', card), venue.mapUrl);
    calendarLinks(card, event, start, venue, index);
    cards.append(card);
  });
  list.replaceChildren(cards);
  list.style.setProperty('--rows', Math.ceil(events.length / 2));
  page.dataset.siyaramEvents = String(events.length);
  find('.siyaram-timeline').hidden = events.length === 0;

  const brandChat = find('.iu-credit-links a[href*="wa.me"]');
  if (brandChat) {
    const link = new URL(brandChat.href);
    const message = [
      'Hi InviteUtsav! 👋', 'I visited the wedding invitation of ' + names + ' and really liked the design.',
      'Theme: Siyaram Raghukul' + (invitationURL ? '\nInvitation URL: ' + invitationURL : ''),
      "I'm interested in creating a similar wedding invitation website. Please share the details."
    ];
    link.searchParams.set('text', message.join('\n\n'));
    brandChat.href = link.href;
  }
})();

(() => {
const root = document.getElementById('siyaram-invitation');
  function startIntro() { root.classList.add('siyaram-is-ready'); }
  var heroImages = Array.from(root.querySelectorAll('.siyaram-hero img')).slice(0, 6);
  var pending = heroImages.filter(function (im) { return !im.complete; }).length;
  if (!pending) { startIntro(); }
  else {
    heroImages.forEach(function (im) {
      if (im.complete) { return; }
      var done = function () { pending -= 1; if (pending <= 0) { startIntro(); } };
      im.addEventListener('load', done, { once: true });
      im.addEventListener('error', done, { once: true });
    });
    window.setTimeout(startIntro, 2500);
  }


})();

(function () {
  'use strict';

  var root = document.getElementById('siyaram-invitation');
  if (!root) { return; }
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame.bind(window);
  var desktopQuery = window.matchMedia('(min-width:1024px)');

  function $(sel, scope) { return (scope || root).querySelector(sel); }
  function $$(sel, scope) { return Array.prototype.slice.call((scope || root).querySelectorAll(sel)); }
  function el(tag, className, text) {
    var n = document.createElement(tag);
    if (className) { n.className = className; }
    if (text !== undefined) { n.textContent = text; }
    return n;
  }
  function unit() {
    var page = $('.siyaram-page');
    var w = page ? page.getBoundingClientRect().width : root.getBoundingClientRect().width;
    return w / (desktopQuery.matches ? 1440 : 390);
  }
  function cssNum(name) { return parseFloat(getComputedStyle(root).getPropertyValue(name)) || 0; }

  /* ---------- 1. LAYOUT ---------- */
  var names = $$('.siyaram-details__name, .siyaram-hero__name');
  function fitNames() {
    var u = unit();
    var range = document.createRange();
    names.forEach(function (node) {
      var max = parseFloat(getComputedStyle(node).getPropertyValue('--fit-w')) || parseFloat(getComputedStyle(node.parentElement).getPropertyValue('--fit-w')) || 0;
      if (!max) { return; }
      node.style.setProperty('--siyaram-fit', '1');
      range.selectNodeContents(node);
      var natural = range.getBoundingClientRect().width;
      var limit = max * u;
      node.style.setProperty('--siyaram-fit', natural > limit ? (limit / natural).toFixed(3) : '1');
    });
  }

  /* Very long ceremony names shrink until date, name and time fit inside the card frame. */
  // Width of the widest single word of a ceremony name at its current size: a word must never be cut in the middle ("Engage-ment").
  var wordProbe = null;
  function widestWord(title) {
    if (!wordProbe) {
      wordProbe = document.createElement('span');
      wordProbe.setAttribute('aria-hidden', 'true');
      wordProbe.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;pointer-events:none;';
      document.body.appendChild(wordProbe);
    }
    var cs = getComputedStyle(title);
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'letterSpacing', 'textTransform'].forEach(function (p) { wordProbe.style[p] = cs[p]; });
    var widest = 0;
    (title.textContent || '').split(/\s+/).forEach(function (word) {
      if (!word) { return; }
      wordProbe.textContent = word;
      widest = Math.max(widest, wordProbe.getBoundingClientRect().width);
    });
    return widest;
  }

  function fitEventTitles() {
    $$('.siyaram-event__body').forEach(function (body) {
      body.style.setProperty('--siyaram-tfit', '1');
      var k = 1;
      var guard = 0;
      // 1. The longest word has to fit across the card on one line (shrink the name just enough).
      var title = body.querySelector('.siyaram-event__title');
      while (title && title.clientWidth > 0 && widestWord(title) > title.clientWidth - 1 && k > 0.4 && guard++ < 24) {
        k -= 0.03;
        body.style.setProperty('--siyaram-tfit', k.toFixed(2));
      }
      guard = 0;
      // 2. Then, as before, date, name and time must fit the frame's inner height.
      var limit = body.clientHeight * 0.64; // the frame's inner window is shorter than the box
      var last = body.lastElementChild;
      while (last && last.offsetTop + last.offsetHeight > limit && k > 0.4 && guard++ < 16) {
        k -= 0.04;
        body.style.setProperty('--siyaram-tfit', k.toFixed(2));
      }
    });
  }

  function markRows() {
    var items = $$('.siyaram-event');
    if (!items.length) { return; }
    var tops = items.map(function (n) { return n.offsetTop; });
    var maxTop = Math.max.apply(null, tops);
    items.forEach(function (n, i) {
      n.classList.toggle('is-last-row', tops[i] === maxTop);
      n.classList.toggle('is-row-end', i === items.length - 1 || tops[i + 1] !== tops[i]);
    });
  }

  function setVar(name, value) { root.style.setProperty(name, String(Math.round(value * 10) / 10)); }
  function minUnits(node) { return node ? parseFloat(getComputedStyle(node).minHeight) / unit() : 0; }

  var layoutQueued = false;
  function layout() {
    layoutQueued = false;
    var u = unit();
    if (!u) { return; }
    fitNames();
    fitEventTitles();
    markRows();

    var panel = $('.siyaram-details__panel');
    setVar('--dy1', panel ? Math.max(0, panel.offsetHeight / u - minUnits(panel)) : 0);

    var flow = $('.siyaram-timeline__flow');
    setVar('--dy2', flow ? flow.offsetHeight / u - cssNum('--base-flow') : -cssNum('--base-flow')); // no ceremonies: the block collapses

    var card = $('.siyaram-couple__card');
    setVar('--dy3', card ? Math.max(0, card.offsetHeight / u - minUnits(card)) : 0);

    setVar('--dyg', $('.siyaram-carousel') ? cssNum('--gallery-extra') : -cssNum('--base-gallery')); // photos are 4:5, taller than the original landscape window

    var venues = $('.siyaram-venues');
    setVar('--dyv', venues ? venues.offsetHeight / u - cssNum('--base-venue') : -cssNum('--base-venue'));

    var rsvp = $('.siyaram-rsvp');
    setVar('--dyr', rsvp ? rsvp.offsetHeight / u - cssNum('--base-rsvp') : -cssNum('--base-rsvp'));
  }
  function requestLayout() { if (!layoutQueued) { layoutQueued = true; raf(layout); } }
  window.addEventListener('resize', function () { requestLayout(); });
  if (desktopQuery.addEventListener) { desktopQuery.addEventListener('change', function () { requestLayout(); }); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(requestLayout); }
  window.addEventListener('load', requestLayout);
  requestLayout();
  if (window.ResizeObserver) {
    var ro = new ResizeObserver(requestLayout);
    ['.siyaram-details__panel', '.siyaram-timeline__flow', '.siyaram-couple__card', '.siyaram-venues', '.siyaram-rsvp'].forEach(function (s) { var n = $(s); if (n) { ro.observe(n); } });
  }

  /* ---------- 2. MOTION ---------- */
  var reveals = $$('.siyaram-reveal');
  reveals.forEach(function (node) {
    var delay = node.getAttribute('data-siyaram-delay');
    if (delay) { node.style.setProperty('--siyaram-delay', delay + 'ms'); }
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('siyaram-is-visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (node) { observer.observe(node); });
  } else {
    reveals.forEach(function (node) { node.classList.add('siyaram-is-visible'); });
  }

  // The couple's message lights up word by word as it scrolls into view.
  var message = $('.siyaram-couple__message');
  if (message) {
    // The owner's own line breaks stay: each typed line is lit word by word, with a line break between lines.
    var lines = message.textContent.trim().split(/\r?\n+/);
    message.textContent = '';
    lines.forEach(function (line, li) {
      var words = line.trim().split(/\s+/).filter(Boolean);
      if (li > 0) { message.appendChild(document.createElement('br')); }
      words.forEach(function (word, idx) {
        message.appendChild(el('span', 'siyaram-message__word', word));
        if (idx < words.length - 1) { message.appendChild(document.createTextNode(' ')); }
      });
    });
  }
  var messageWords = $$('.siyaram-message__word');
  var parallaxNodes = $$('[data-siyaram-parallax]').map(function (n) { return { node: n, factor: parseFloat(n.getAttribute('data-siyaram-parallax')) || 0 }; });
  var scheduled = false;
  function update() {
    scheduled = false;
    var rect = root.getBoundingClientRect();
    var scrolled = Math.max(0, -rect.top);
    var limit = 1300 * unit();
    if (!reduceMotion) {
      var y = Math.min(scrolled, limit);
      parallaxNodes.forEach(function (item) { item.node.style.setProperty('--siyaram-py', (y * item.factor).toFixed(1) + 'px'); });
    }
    if (message && messageWords.length) {
      var box = message.getBoundingClientRect();
      var vh = window.innerHeight;
      var progress = (vh * 0.82 - box.top) / (vh * 0.55 + box.height * 0.2);
      progress = Math.min(1, Math.max(0, progress));
      var lit = reduceMotion ? messageWords.length : Math.round(progress * messageWords.length);
      messageWords.forEach(function (w, i) { w.classList.toggle('siyaram-is-lit', i < lit); });
    }
  }
  function requestUpdate() { if (!scheduled) { scheduled = true; raf(update); } }
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  requestUpdate();

  // Small flowers drifting down from the top of the screen (fixed canvas, drawn in code, very soft).
  if (!reduceMotion) {
    var fc = document.createElement('canvas');
    fc.className = 'siyaram-petals';
    fc.setAttribute('aria-hidden', 'true');
    document.body.appendChild(fc);
    var fx = fc.getContext('2d');
    var fw = 0;
    var fh = 0;
    var fdpr = Math.min(window.devicePixelRatio || 1, 2);
    var flowers = [];
    var fcolors = ['#d9822b', '#b24304', '#e0a458', '#c2556b'];
    var fsize = function () {
      fw = window.innerWidth; fh = window.innerHeight;
      fc.width = Math.round(fw * fdpr); fc.height = Math.round(fh * fdpr);
      fx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
    };
    fsize();
    window.addEventListener('resize', fsize);
    var fcount = fw < 700 ? 14 : 24;
    for (var q = 0; q < fcount; q += 1) {
      flowers.push({ x: Math.random(), y: Math.random() * -1, r: 4 + Math.random() * 4, vy: 22 + Math.random() * 28, sway: 12 + Math.random() * 22, ph: Math.random() * 6.28, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 1.2, c: fcolors[q % fcolors.length] });
    }
    var drawFlower = function (f, px, py) {
      fx.save();
      fx.translate(px, py);
      fx.rotate(f.rot);
      fx.fillStyle = f.c;
      for (var k = 0; k < 5; k += 1) {
        fx.rotate(1.2566);
        fx.beginPath();
        fx.ellipse(0, -f.r * 0.62, f.r * 0.36, f.r * 0.62, 0, 0, 6.2832);
        fx.fill();
      }
      fx.fillStyle = '#fff3d6';
      fx.beginPath();
      fx.arc(0, 0, f.r * 0.22, 0, 6.2832);
      fx.fill();
      fx.restore();
    };
    var flast = performance.now();
    var fall = function (now) {
      var dt = Math.min(0.05, (now - flast) / 1000);
      flast = now;
      if (!document.hidden) {
        fx.clearRect(0, 0, fw, fh);
        flowers.forEach(function (f) {
          f.y += f.vy * dt / fh;
          f.ph += dt * 1.1;
          f.rot += f.vr * dt;
          if (f.y > 1.05) { f.y = -0.05; f.x = Math.random(); }
          drawFlower(f, f.x * fw + Math.sin(f.ph) * f.sway, f.y * fh);
        });
      }
      requestAnimationFrame(fall);
    };
    requestAnimationFrame(fall);
  }

  // Soft lamp lights rising through the hero (replaces the flock of birds).
  var canvas = $('.siyaram-hero__birds');
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var birds = [];
    var heroVisible = true;
    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var sizeCanvas = function () {
      var b = canvas.getBoundingClientRect();
      width = Math.max(1, b.width); height = Math.max(1, b.height);
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    sizeCanvas();
    window.addEventListener('resize', sizeCanvas);
    for (var i = 0; i < 16; i += 1) {
      birds.push({ x: 0.08 + Math.random() * 0.84, y: 0.35 + Math.random() * 0.6, vy: 0.012 + Math.random() * 0.02, sway: 0.006 + Math.random() * 0.012, size: 0.7 + Math.random() * 1.1, phase: Math.random() * 6.28 });
    }    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { heroVisible = entries[0].isIntersecting; }).observe(canvas);
    }
    var last = performance.now();
    var fly = function (now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (heroVisible) {
        ctx.clearRect(0, 0, width, height);
        var scale = width / 395;
        birds.forEach(function (b) {
          b.y -= b.vy * dt;
          b.phase += dt * 2.2;
          if (b.y < 0.08) { b.y = 0.98; b.x = 0.08 + Math.random() * 0.84; }
          var px = (b.x + Math.sin(b.phase) * b.sway) * width;
          var py = b.y * height;
          var r = (2.2 + Math.sin(b.phase * 3.1) * 0.5) * b.size * scale;
          var fade = Math.min(1, b.y / 0.25) * Math.min(1, (1 - b.y) / 0.12);
          var g = ctx.createRadialGradient(px, py, 0, px, py, r * 4.2);
          g.addColorStop(0, 'rgba(255,214,128,' + (0.85 * fade).toFixed(3) + ')');
          g.addColorStop(0.35, 'rgba(255,170,70,' + (0.34 * fade).toFixed(3) + ')');
          g.addColorStop(1, 'rgba(255,150,50,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(px, py, r * 4.2, 0, 6.2832);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,240,200,' + (0.95 * fade).toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(px, py, r * 0.55, 0, 6.2832);
          ctx.fill();        });
      }
      raf(fly);
    };
    raf(fly);
  }

  /* Wedding date reveal and fireworks. */
  (function dateReveal() {
    var box = $('#siyaramDate');
    if (!box) { return; }
    var hearts = $$('.siyaram-date__heart', box);
    var trigger = function () {};

    // fireworks on both sides, started when the complete date is revealed
    var leftC = $('#siyaramFireworksLeft');
    var rightC = $('#siyaramFireworksRight');
    if (leftC && rightC && !reduceMotion) {
      var COLORS = ['#ecc87a', '#fff1d0', '#d9822b', '#e8aebb', '#c2556b', '#f4d98f'];
      var SIZE = {
        small: { rise: 0.013, count: [8, 14], speed: [0.6, 1.6], decay: [0.02, 0.034], dot: [1, 2], ty: [0.24, 0.4] },
        medium: { rise: 0.017, count: [16, 24], speed: [0.9, 2.2], decay: [0.014, 0.026], dot: [1.2, 2.4], ty: [0.16, 0.32] },
        large: { rise: 0.021, count: [26, 40], speed: [1.3, 3.1], decay: [0.009, 0.018], dot: [1.6, 3.1], ty: [0.08, 0.22] }
      };
      var rigs = [{ canvas: leftC, side: 'left' }, { canvas: rightC, side: 'right' }].map(function (r) {
        return { canvas: r.canvas, side: r.side, ctx: r.canvas.getContext('2d'), dpr: Math.min(window.devicePixelRatio || 1, 2), parts: [], running: false, launching: false, w: 0, h: 0 };
      });
      var sizeRig = function (rig) {
        var b = rig.canvas.getBoundingClientRect();
        rig.w = b.width; rig.h = b.height;
        rig.canvas.width = Math.max(1, b.width * rig.dpr); rig.canvas.height = Math.max(1, b.height * rig.dpr);
        rig.ctx.setTransform(rig.dpr, 0, 0, rig.dpr, 0, 0);
      };
      rigs.forEach(sizeRig);
      window.addEventListener('resize', function () { rigs.forEach(sizeRig); }, { passive: true });
      var rnd = function (a, b) { return a + Math.random() * (b - a); };
      var launch = function (rig, size, style) {
        var cfg = SIZE[size];
        var left = rig.side === 'left';
        var ox = left ? rig.w * rnd(0.05, 0.23) : rig.w * rnd(0.77, 0.95);
        var tx = left ? rig.w * rnd(0.18, 0.18 + (size === 'large' ? 0.4 : 0.3)) : rig.w * rnd(0.44, 0.44 + (size === 'large' ? 0.4 : 0.3));
        rig.parts.push({ kind: 'shell', x: ox, y: rig.h, vx: (tx - ox) / rnd(56, 70), vy: -(rig.h * cfg.rise + Math.random() * 1.8), ty: rig.h * rnd(cfg.ty[0], cfg.ty[1]), color: COLORS[Math.floor(Math.random() * COLORS.length)], size: size, style: style, r: size === 'large' ? 2.6 : size === 'small' ? 1.4 : 2, trail: [] });
      };
      var explode = function (rig, sh) {
        var cfg = SIZE[sh.size];
        var n = Math.floor(rnd(cfg.count[0], cfg.count[1]));
        for (var i = 0; i < n; i += 1) {
          var ang = (Math.PI * 2 * i) / n + Math.random() * 0.3;
          var sp = rnd(cfg.speed[0], cfg.speed[1]);
          var decay = rnd(cfg.decay[0], cfg.decay[1]);
          var grav = 0.026;
          if (sh.style === 'peony') { sp *= 0.7 + Math.random() * 0.7; }
          if (sh.style === 'willow') { sp *= 0.55; decay *= 0.55; grav = 0.05; }
          rig.parts.push({ kind: 'spark', x: sh.x, y: sh.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: grav, life: 1, decay: decay, color: sh.color, size: rnd(cfg.dot[0], cfg.dot[1]) });
        }
      };
      var tick = function (rig) {
        if (!rig.running) { return; }
        var ctx = rig.ctx;
        ctx.clearRect(0, 0, rig.w, rig.h);
        for (var i = rig.parts.length - 1; i >= 0; i -= 1) {
          var p = rig.parts[i];
          if (p.kind === 'shell') {
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > 6) { p.trail.shift(); }
            p.x += p.vx; p.y += p.vy; p.vy += 0.05;
            ctx.fillStyle = p.color;
            for (var t = 0; t < p.trail.length; t += 1) {
              ctx.globalAlpha = ((t + 1) / p.trail.length) * 0.36;
              ctx.beginPath(); ctx.arc(p.trail[t].x, p.trail[t].y, p.r * 0.65, 0, 6.2832); ctx.fill();
            }
            ctx.globalAlpha = 0.92; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
            if (p.vy >= -0.3 || p.y <= p.ty) { explode(rig, p); rig.parts.splice(i, 1); }
          } else {
            p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.99; p.life -= p.decay;
            if (p.life <= 0) { rig.parts.splice(i, 1); continue; }
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life * 0.22; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 2.8, 0, 6.2832); ctx.fill();
            ctx.globalAlpha = p.life; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.2832); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
        if (!rig.launching && rig.parts.length === 0) { rig.running = false; ctx.clearRect(0, 0, rig.w, rig.h); return; }
        raf(function () { tick(rig); });
      };
      var PROGRAM = [[0, 'large', 'peony'], [260, 'small', 'ring'], [700, 'medium', 'willow'], [1150, 'large', 'ring'], [1600, 'small', 'peony'], [2100, 'medium', 'peony'], [2600, 'large', 'willow']];
      var start = function (rig, offset) {
        if (rig.running) { return; }
        rig.running = true; rig.launching = true;
        var last = 0;
        PROGRAM.forEach(function (s) {
          var d = Math.max(0, s[0] + offset + (Math.random() - 0.5) * 220);
          last = Math.max(last, d);
          window.setTimeout(function () { launch(rig, s[1], s[2]); }, d);
        });
        window.setTimeout(function () { rig.launching = false; }, last + 150);
        raf(function () { tick(rig); });
      };
      trigger = function () { sizeRig(rigs[0]); sizeRig(rigs[1]); start(rigs[0], 0); start(rigs[1], 180); };
    }

    // A single foil covers the three hearts. One brush follows six connected sweeps.
    const row = box.querySelector('.siyaram-date__hearts');
    const foil = document.createElement('canvas');
    foil.className = 'wedding-date-foil';
    foil.setAttribute('aria-hidden', 'true');
    row.append(foil);
    const ctx = foil.getContext('2d');
    if (!ctx || !window.Path2D) { row.dataset.revealState = 'revealed'; foil.remove(); return; }

    const base = document.createElement('canvas');
    const ink = base.getContext('2d');
    const shape = new Path2D(box.querySelector('#siyaramHeartClip path').getAttribute('d'));
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const duration = 3300;
    let points = [], totalLength = 0, brush = 0, scale = 1, progress = 0;
    let animation = 0, thresholdCheck = 0, startTime = null, sizeWatch, lineWatch;
    row.dataset.revealState = 'waiting';

    function draw(fraction) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, foil.width, foil.height);
      ctx.drawImage(base, 0, 0);
      if (!fraction || !points.length) return;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = brush;
      ctx.lineJoin = ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      const distance = totalLength * fraction;
      for (let i = 1; i < points.length; i++) {
        const to = points[i], from = points[i - 1];
        if (to.distance <= distance) { ctx.lineTo(to.x, to.y); continue; }
        const ratio = (distance - from.distance) / (to.distance - from.distance);
        ctx.lineTo(from.x + (to.x - from.x) * ratio, from.y + (to.y - from.y) * ratio);
        break;
      }
      ctx.stroke();
    }

    function measure() {
      const w = row.clientWidth, h = row.clientHeight;
      if (!w || !h) return;
      scale = Math.min(window.devicePixelRatio || 1, 2);
      foil.width = base.width = Math.round(w * scale);
      foil.height = base.height = Math.round(h * scale);
      ink.setTransform(scale, 0, 0, scale, 0, 0);
      const styles = getComputedStyle(root);
      const tones = ['--siyaram-foil-a', '--siyaram-foil-b', '--siyaram-foil-c']
        .map((key, i) => styles.getPropertyValue(key).trim() || ['#a8452a', '#7a2418', '#4b0f16'][i]);
      hearts.forEach(heart => {
        const width = heart.offsetWidth, height = heart.offsetHeight;
        if (!width || !height) return;
        ink.save();
        ink.translate(heart.offsetLeft, heart.offsetTop);
        ink.scale(width, height);
        ink.clip(shape);
        ink.scale(1 / width, 1 / height);
        const shade = ink.createLinearGradient(0, 0, width, height);
        tones.forEach((color, i) => shade.addColorStop(i / 2, color));
        ink.fillStyle = shade;
        ink.fillRect(0, 0, width, height);
        ink.strokeStyle = 'rgba(255,214,150,.20)';
        ink.lineWidth = 2;
        ink.beginPath();
        for (let x = -height; x < width; x += 11) {
          ink.moveTo(x, 0); ink.lineTo(x + height, height);
        }
        ink.stroke();
        ink.restore();
      });

      const passes = 6, step = h / passes;
      brush = step * 1.66;
      points = [];
      totalLength = 0;
      for (let pass = 0; pass < passes; pass++) {
        for (let i = 0; i <= 32; i++) {
          const t = i / 32;
          const x = -brush / 2 + (pass % 2 ? 1 - t : t) * (w + brush);
          const wave = Math.sin(t * Math.PI * 4 + pass * 0.7) * Math.sin(t * Math.PI);
          const y = (pass + 0.5) * step + wave * step * 0.13;
          const last = points[points.length - 1];
          if (last) totalLength += Math.hypot(x - last.x, y - last.y);
          points.push({ x, y, distance: totalLength });
        }
      }
      draw(progress);
    }

    function finish() {
      if (row.dataset.revealState === 'revealed') return;
      cancelAnimationFrame(animation);
      cancelAnimationFrame(thresholdCheck);
      row.dataset.revealState = 'revealed';
      foil.remove();
      window.removeEventListener('scroll', scheduleCheck);
      window.removeEventListener('resize', onResize);
      if (sizeWatch) sizeWatch.disconnect();
      if (lineWatch) lineWatch.disconnect();
      motionPreference.removeEventListener('change', preferenceChanged);
      if (!motionPreference.matches) trigger();
    }
    function advance(now) {
      if (startTime === null) startTime = now;
      progress = Math.min(1, (now - startTime) / duration);
      draw(progress);
      if (progress >= 1) { finish(); return; }
      animation = requestAnimationFrame(advance);
    }
    function checkPosition() {
      thresholdCheck = 0;
      if (row.dataset.revealState !== 'waiting') return;
      const rect = row.getBoundingClientRect();
      if (rect.height === 0 || rect.bottom <= 0 || rect.top > window.innerHeight * 0.75) return;
      row.dataset.revealState = 'revealing';
      window.removeEventListener('scroll', scheduleCheck);
      if (motionPreference.matches) { finish(); return; }
      animation = requestAnimationFrame(advance);
    }
    function scheduleCheck() {
      if (!thresholdCheck && row.dataset.revealState === 'waiting')
        thresholdCheck = requestAnimationFrame(checkPosition);
    }
    function onResize() {
      measure();
      if (lineWatch) lineWatch.disconnect();
      if (window.IntersectionObserver && row.dataset.revealState === 'waiting') {
        // A viewport-height margin also catches the row crossing the line during a layout shift.
        lineWatch = new IntersectionObserver(scheduleCheck, { rootMargin: '0px 0px -' + (window.innerHeight / 4) + 'px 0px' });
        lineWatch.observe(row);
      }
      scheduleCheck();
    }
    function preferenceChanged() {
      if (motionPreference.matches && row.dataset.revealState === 'revealing') finish();
    }
    if (window.ResizeObserver) {
      sizeWatch = new ResizeObserver(() => { measure(); scheduleCheck(); });
      sizeWatch.observe(row);
    }
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', onResize);
    motionPreference.addEventListener('change', preferenceChanged);
    onResize();


  })();
  /* ---------- 3. FEATURES ---------- */
  // Countdown to the wedding day.
  var cd = $('[data-siyaram-date]');
  if (cd) {
    var target = new Date(cd.getAttribute('data-siyaram-date')).getTime();
    var units = { days: $('[data-siyaram-unit="days"]', cd), hours: $('[data-siyaram-unit="hours"]', cd), minutes: $('[data-siyaram-unit="minutes"]', cd), seconds: $('[data-siyaram-unit="seconds"]', cd) };
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };
    var tick = function () {
      var total = Math.floor(Math.max(0, target - Date.now()) / 1000);
      units.days.textContent = pad(Math.floor(total / 86400));
      units.hours.textContent = pad(Math.floor((total % 86400) / 3600));
      units.minutes.textContent = pad(Math.floor((total % 3600) / 60));
      units.seconds.textContent = pad(total % 60);
      units.days.style.setProperty('--p', Math.min(100, Math.floor(total / 86400)).toString());
      units.hours.style.setProperty('--p', (Math.floor((total % 86400) / 3600) / 24 * 100).toFixed(1));
      units.minutes.style.setProperty('--p', (Math.floor((total % 3600) / 60) / 60 * 100).toFixed(1));
      units.seconds.style.setProperty('--p', ((total % 60) / 60 * 100).toFixed(1));
    };
    if (!isNaN(target)) { tick(); window.setInterval(tick, 1000); }
  }


  document.documentElement.classList.add('invite-interactive');
  requestLayout();
})();

/* Siyaram invitations: the Scroll to Continue cue on the landing screen. Shown once the opening screen is gone and while the guest is still at the top;
   a tap glides slowly (about two seconds) to the invitation panel; any wheel / touch / key press by the guest stops the glide. */
(function () {
  'use strict';
  var cue = document.getElementById('siyaram-scrollcue');
  if (!cue) { return; }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update() {
    var top = window.pageYOffset || document.documentElement.scrollTop || 0;
    cue.classList.toggle('is-on', !document.getElementById('siyaram-gate') && top < 60);
  }
  var gliding = false;
  function glideTo(targetTop) {
    var from = window.pageYOffset || document.documentElement.scrollTop || 0;
    var dist = targetTop - from;
    if (!dist) { return; }
    if (reduce) { window.scrollTo(0, targetTop); return; }
    var dur = Math.min(3200, Math.max(2000, Math.abs(dist) * 1.5)); // slow on purpose
    var t0 = null;
    gliding = true;
    function stop() { gliding = false; }
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stop, { once: true, passive: true }); });
    function step(ts) {
      if (!gliding) { return; }
      if (t0 === null) { t0 = ts; }
      var p = Math.min(1, (ts - t0) / dur);
      var e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; // ease in-out
      window.scrollTo(0, from + dist * e);
      if (p < 1) { window.requestAnimationFrame(step); } else { gliding = false; }
    }
    window.requestAnimationFrame(step);
  }
  cue.addEventListener('click', function () {
    // the invitation panel is the next block after the landing screen (the section element itself starts at the page top)
    var target = document.querySelector('.siyaram-details__panel') || document.querySelector('.siyaram-details');
    if (target) { glideTo(Math.max(0, Math.round(target.getBoundingClientRect().top + (window.pageYOffset || 0) - 30))); }
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  if (window.MutationObserver) { new MutationObserver(update).observe(document.body, { childList: true }); }
  document.addEventListener('click', function () { window.setTimeout(update, 120); });
  window.setTimeout(update, 600);
  update();
})();

(() => {
  'use strict';
  const menus = [...document.querySelectorAll('details[data-add-to-calendar]')];
  document.addEventListener('click', event => {
    const selected = event.target.closest('summary.add-to-calendar__trigger');
    menus.forEach(menu => { if (!selected || !menu.contains(selected)) menu.open = false; });
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const open = menus.find(menu => menu.open);
    if (open) { open.open = false; open.querySelector('summary').focus(); }
  });

  function legacyCopy(value) {
    const previous = document.activeElement;
    const field = document.createElement('textarea');
    field.value = value;
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px';
    field.readOnly = true;
    document.body.append(field);
    field.select();
    field.setSelectionRange(0, value.length);
    let copied = false;
    try { copied = document.execCommand('copy'); }
    catch { /* A browser can require manual copying. */ }
    field.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    return copied;
  }
  async function copy(value) {
    try {
      if (window.isSecureContext && navigator.clipboard) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch { /* Continue with the local-file fallback. */ }
    return legacyCopy(value);
  }
  document.querySelectorAll('[data-siyaram-copy]').forEach(button => {
    const hint = button.matches('.siyaram-hashtag__pill') ? document.querySelector('.siyaram-hashtag__hint') : null;
    let resetTimer;
    button.addEventListener('click', async () => {
      const value = button.dataset.siyaramCopy;
      if (!await copy(value)) {
        window.prompt('Copy to clipboard', value);
        return;
      }
      button.classList.add('siyaram-is-copied');
      if (hint) {
        hint.textContent = hint.dataset.hintDone;
        hint.classList.add('siyaram-is-copied');
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        button.classList.remove('siyaram-is-copied');
        if (hint) {
          hint.textContent = hint.dataset.hintDefault;
          hint.classList.remove('siyaram-is-copied');
        }
      }, 1800);
    });
  });
})();

(() => {
  const invitation = document.getElementById('siyaram-invitation');
  const track = document.getElementById('wedding-soundtrack');
  const toggle = invitation.querySelector('.siyaram-music');
  const gestures = ['touchend', 'click', 'keydown'];
  let playMusic = true;

  function showPlaying(playing) {
    invitation.classList.toggle('siyaram-is-music-playing', playing);
    toggle.setAttribute('aria-pressed', String(playing));
  }

  function start() {
    const sync = () => showPlaying(!track.paused && track.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA);
    track.play().then(sync, sync);
  }

  function firstInteraction(event) {
    if (playMusic && track.paused && !toggle.contains(event.target)) start();
  }

  for (const gesture of gestures) {
    document.addEventListener(gesture, firstInteraction, { capture: true, passive: true });
  }
  track.addEventListener('playing', () => {
    showPlaying(true);
    for (const gesture of gestures) document.removeEventListener(gesture, firstInteraction, true);
  });
  track.addEventListener('pause', () => showPlaying(false));
  track.addEventListener('error', () => showPlaying(false));
  toggle.addEventListener('click', () => {
    playMusic = track.paused;
    if (playMusic) start();
    else track.pause();
  });

  start();
})();
