// Funnel buttons for the upsell and downsell pages.
// <a data-yes="wme-archetype" data-next="/bme-welcome">  charges the saved card, then goes to data-next
// <a data-no data-next="/bme-downsell">                   skips to data-next
(function () {
  const sessionId = new URLSearchParams(location.search).get('session_id') || '';
  const withSession = (path) => path + (path.includes('?') ? '&' : '?') + 'session_id=' + encodeURIComponent(sessionId);

  document.querySelectorAll('[data-no]').forEach((a) => {
    a.href = withSession(a.dataset.next);
  });

  document.querySelectorAll('[data-yes]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      if (btn.dataset.busy) return;
      const all = document.querySelectorAll('[data-yes]');
      all.forEach((b) => { b.dataset.busy = '1'; b.dataset.label = b.textContent; b.textContent = 'Adding to your order…'; b.style.opacity = '.7'; });
      try {
        const res = await fetch('/api/one-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ session_id: sessionId, offer: btn.dataset.yes }),
        });
        const data = await res.json();
        if (data.ok) return (location.href = withSession(btn.dataset.next));
        if (data.url) return (location.href = data.url); // bank wants the buyer to confirm
        throw new Error(data.error || 'Something went wrong.');
      } catch (err) {
        alert(err.message + ' Your original order is safe. Email lucinda@hellolucinda.com and we will sort it out.');
        all.forEach((b) => { delete b.dataset.busy; b.textContent = b.dataset.label; b.style.opacity = ''; });
      }
    });
  });
})();
