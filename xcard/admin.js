<script>
  // Load current config on page load
  async function loadCurrent() {
    try {
      const res = await fetch('/api/config');
      const c   = await res.json();
      document.getElementById('current-info').innerHTML =
        `<span>Current image:</span> ${c.imageUrl || '—'}<br>` +
        `<span>Current URL:</span> ${c.destinationUrl || '—'}`;
      // Pre-fill fields
      document.getElementById('imageUrl').value       = c.imageUrl       || '';
      document.getElementById('destinationUrl').value = c.destinationUrl || '';
      document.getElementById('title').value          = c.title          || '';
      document.getElementById('description').value    = c.description    || '';
      updatePreview(c.imageUrl);
    } catch (e) {
      document.getElementById('current-info').textContent = 'Could not load current settings.';
    }
  }

  function updatePreview(url) {
    const box = document.getElementById('preview-box');
    if (url && url.startsWith('http')) {
      box.innerHTML = `<img src="${url}" alt="preview" onerror="this.parentNode.innerHTML='<span class=no-img>Image failed to load</span>'"><div class="play-icon"></div>`;
    } else {
      box.innerHTML = '<span class="no-img">Enter an image URL above to preview</span>';
    }
  }

  document.getElementById('imageUrl').addEventListener('input', e => updatePreview(e.target.value.trim()));

  async function saveConfig() {
    const btn  = document.getElementById('save-btn');
    const msg  = document.getElementById('msg');
    msg.className = 'msg';

    const payload = {
      password:       document.getElementById('password').value,
      imageUrl:       document.getElementById('imageUrl').value.trim(),
      destinationUrl: document.getElementById('destinationUrl').value.trim(),
      title:          document.getElementById('title').value.trim() || 'Watch Video',
      description:    document.getElementById('description').value.trim() || 'Click to watch the full video'
    };

    if (!payload.imageUrl || !payload.destinationUrl) {
      msg.textContent  = 'Please fill in the image URL and destination URL.';
      msg.className    = 'msg error';
      return;
    }

    btn.disabled    = true;
    btn.textContent = 'Saving...';

    try {
      const res  = await fetch('/api/config', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        msg.textContent = '✅ Saved! Your X card is now live with the new image and URL.';
        msg.className   = 'msg success';
        loadCurrent();
      } else {
        msg.textContent = data.error || 'Something went wrong.';
        msg.className   = 'msg error';
      }
    } catch (e) {
      msg.textContent = 'Network error. Please try again.';
      msg.className   = 'msg error';
    }

    btn.disabled    = false;
    btn.textContent = 'Save & Go Live';
  }

  loadCurrent();
