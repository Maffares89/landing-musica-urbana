if(localStorage.getItem("logeado") !== "true"){
  // Si no está logueado, redirigir al login
  window.location.href = "login.html";
}// Actualización de datos cada 3 segundos (simulación)
setInterval(() => {
  document.getElementById('usuarios').textContent = Math.floor(Math.random() * 200);
  document.getElementById('ventas').textContent = `$${Math.floor(Math.random() * 1000)}`;
  document.getElementById('visitas').textContent = Math.floor(Math.random() * 5000);
  document.getElementById('notificaciones').textContent = `${Math.floor(Math.random() * 10)} nuevas`;
}, 3000);
// === Gráfico de Ventas ===
const ctx = document.getElementById('graficoVentas').getContext('2d');

const chart = new Chart(ctx, {
  type: 'bar', // tipo: 'bar', 'line', 'pie', etc.
  data: {
    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    datasets: [{
      label: 'Ventas ($)',
      data: [120, 200, 150, 220, 180, 250],
      backgroundColor: '#3b82f6',
      borderRadius: 6,
    }]
  },
  options: {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true
      }
    },
    plugins: {
      legend: {
        display: false
      }
    }
  }
});

// Actualiza el gráfico dinámicamente
setInterval(() => {
  chart.data.datasets[0].data = chart.data.datasets[0].data.map(() => Math.floor(Math.random() * 300));
  chart.update();
}, 4000);
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("logeado"); // Borrar sesión
  window.location.href = "login.html"; // Volver al login
});
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('musicSearchForm');
  const input = document.getElementById('musicSearchInput');
  const results = document.getElementById('musicResults');
  const backToLandingBtn = document.getElementById('backToLandingBtn');
backToLandingBtn.addEventListener('click', () => {
  window.location.href = '../index.html'; // Ajusta la ruta según la ubicación real
});
document.addEventListener('DOMContentLoaded', () => {
  // =======================
  // VERIFICAR LOGIN
  // =======================
  if(localStorage.getItem("logeado") !== "true"){
    window.location.href = "login.html";
  }

  // =======================
  // BOTONES HEADER
  // =======================
  document.getElementById('logoutBtn').addEventListener('click', () => {
    localStorage.removeItem("logeado");
    window.location.href = "login.html";
  });

  document.getElementById('darkModeBtn').addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
  });

  document.getElementById('backToLandingBtn').addEventListener('click', () => {
    window.location.href = '../index.html'; // Ajusta ruta si tu landing está en otra carpeta
  });

  // =======================
  // WIDGETS DINÁMICOS
  // =======================
  const usuariosEl = document.getElementById('usuarios');
  const ventasEl = document.getElementById('ventas');
  const visitasEl = document.getElementById('visitas');
  const notificacionesEl = document.getElementById('notificaciones');

  function actualizarWidgets() {
    usuariosEl.textContent = `Usuarios: ${Math.floor(Math.random()*500)}`;
    ventasEl.textContent = `Ventas: $${Math.floor(Math.random()*5000)}`;
    visitasEl.textContent = `Visitas: ${Math.floor(Math.random()*1000)}`;
    notificacionesEl.textContent = `Notificaciones: ${Math.floor(Math.random()*20)}`;
  }
  actualizarWidgets();
  setInterval(actualizarWidgets, 3000);

  // =======================
  // MÚSICA REAL (iTunes API)
  // =======================
  const form = document.getElementById('musicSearchForm');
  const input = document.getElementById('musicSearchInput');
  const results = document.getElementById('musicResults');
  let currentAudio = null;
  let currentTrackId = null;
  let rafId = null;

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const q = (input.value||'').trim() || 'SM mc.7';
    await searchAndRender(q);
  });

  async function searchAndRender(term){
    results.innerHTML = `<div class="loading">Buscando "${term}"…</div>`;
    try{
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=10`;
      const res = await fetch(url);
      const json = await res.json();
      const items = json.results || [];
      if(!items.length){ results.innerHTML = `<div class="no-results">No se encontraron canciones</div>`; return; }
      results.innerHTML = items.map(itemToCard).join('');
      attachControls();
    }catch(err){ console.error(err); results.innerHTML = `<div class="error">Error al buscar: ${err.message}</div>`; }
  }

  function itemToCard(track){
    const duration = track.trackTimeMillis ? Math.round(track.trackTimeMillis/1000) : 30;
    return `<div class="music-card" data-trackid="${track.trackId}" data-preview="${track.previewUrl||''}">
      <div class="music-info">
        <button class="play-btn">►</button>
        <div class="meta">
          <div class="title">${track.trackName}</div>
          <div class="artist">${track.artistName}</div>
          <div class="duration">${Math.floor(duration/60)}:${(duration%60).toString().padStart(2,'0')}</div>
        </div>
      </div>
      <div class="progress-wrap"><div class="progress"></div></div>
      <form class="comment-form" data-trackid="${track.trackId}">
        <input type="text" name="commentName" placeholder="Tu nombre" required />
        <input type="text" name="commentText" placeholder="Comentario" required />
        <button type="submit">Comentar</button>
      </form>
      <div class="comments-list"></div>
    </div>`;
  }

  function attachControls(){
    results.querySelectorAll('.music-card').forEach(card=>{
      const playBtn = card.querySelector('.play-btn');
      const preview = card.dataset.preview;
      const trackId = card.dataset.trackid;
      const progressBar = card.querySelector('.progress');
      const commentsList = card.querySelector('.comments-list');
      loadComments(trackId, commentsList);

      playBtn.addEventListener('click', ()=>{
        if(!preview){ alert('No hay preview'); return; }
        if(currentTrackId!==trackId){ stopCurrentAudio(); currentAudio=new Audio(preview); currentTrackId=trackId; currentAudio.play(); startProgressUpdater(currentAudio,progressBar); currentAudio.addEventListener('ended',()=>stopCurrentAudio()); }
        else { if(currentAudio.paused) currentAudio.play(); else currentAudio.pause(); }
        updatePlayButtons();
      });

      const form = card.querySelector('.comment-form');
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const name=form.commentName.value.trim();
        const text=form.commentText.value.trim();
        if(!name||!text)return;
        saveComment(trackId,{name,text,date:Date.now()});
        form.reset();
        loadComments(trackId,commentsList);
      });
    });
  }

  function stopCurrentAudio(){ if(currentAudio){ currentAudio.pause(); currentAudio.currentTime=0; } if(rafId) cancelAnimationFrame(rafId); currentAudio=null; currentTrackId=null; updatePlayButtons(); }
  function updatePlayButtons(){ results.querySelectorAll('.music-card').forEach(card=>{ const btn=card.querySelector('.play-btn'); btn.textContent=card.dataset.trackid===currentTrackId && currentAudio && !currentAudio.paused ? '❚❚':'►'; }); }
  function startProgressUpdater(audio, bar){ function raf(){ const pct=(audio.currentTime/audio.duration)*100; bar.style.width=pct+'%'; rafId=requestAnimationFrame(raf); } if(rafId) cancelAnimationFrame(rafId); raf(); }
  function saveComment(trackId,comment){ const key='comments_'+trackId; const arr=JSON.parse(localStorage.getItem(key)||'[]'); arr.unshift(comment); localStorage.setItem(key,JSON.stringify(arr)); }
  function loadComments(trackId,container){ const arr=JSON.parse(localStorage.getItem('comments_'+trackId)||'[]'); if(!arr.length){ container.innerHTML='<div class="no-comments">Sé el primero en comentar</div>'; return; } container.innerHTML=arr.map(c=>`<div class="comment"><strong>${c.name}</strong><div>${c.text}</div></div>`).join(''); }

  // búsqueda inicial
  searchAndRender('SM mc.7');
});


  let currentAudio = null;
  let currentTrackId = null;
  let rafId = null;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = (input.value || '').trim() || 'SM mc.7';
    await searchAndRender(q);
  });

  async function searchAndRender(term) {
    results.innerHTML = `<div class="loading">Buscando "${term}"…</div>`;
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=10`;
      const res = await fetch(url);
      const json = await res.json();
      const items = json.results || [];
      if (!items.length) {
        results.innerHTML = `<div class="no-results">No se encontraron canciones para "${term}".</div>`;
        return;
      }
      results.innerHTML = items.map(itemToCard).join('');
      attachControls();
    } catch (err) {
      console.error(err);
      results.innerHTML = `<div class="error">Error al buscar: ${err.message}</div>`;
    }
  }

  function itemToCard(track) {
    const duration = track.trackTimeMillis ? Math.round(track.trackTimeMillis / 1000) : 30;
    return `
      <div class="music-card" data-trackid="${track.trackId}" data-preview="${track.previewUrl || ''}">
        <div class="music-info">
          <button class="play-btn">►</button>
          <div class="meta">
            <div class="title">${track.trackName}</div>
            <div class="artist">${track.artistName}</div>
            <div class="duration">${Math.floor(duration/60)}:${(duration%60).toString().padStart(2,'0')}</div>
          </div>
        </div>

        <div class="progress-wrap">
          <div class="progress"></div>
        </div>

        <form class="comment-form" data-trackid="${track.trackId}">
          <input type="text" name="commentName" placeholder="Tu nombre" required />
          <input type="text" name="commentText" placeholder="Comentario" required />
          <button type="submit">Comentar</button>
        </form>

        <div class="comments-list"></div>
      </div>
    `;
  }

  function attachControls() {
    results.querySelectorAll('.music-card').forEach(card => {
      const playBtn = card.querySelector('.play-btn');
      const preview = card.dataset.preview;
      const trackId = card.dataset.trackid;
      const progressBar = card.querySelector('.progress');
      const commentsList = card.querySelector('.comments-list');

      loadComments(trackId, commentsList);

      playBtn.addEventListener('click', () => {
        if (!preview) return alert('No hay preview disponible.');
        if (currentTrackId !== trackId) {
          stopCurrentAudio();
          currentAudio = new Audio(preview);
          currentTrackId = trackId;
          currentAudio.play();
          startProgressUpdater(currentAudio, progressBar);
          currentAudio.addEventListener('ended', () => stopCurrentAudio());
        } else {
          if (currentAudio.paused) currentAudio.play();
          else currentAudio.pause();
        }
        updatePlayButtons();
      });

      const form = card.querySelector('.comment-form');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.commentName.value.trim();
        const text = form.commentText.value.trim();
        if (!name || !text) return;
        saveComment(trackId, {name,text,date:Date.now()});
        form.reset();
        loadComments(trackId, commentsList);
      });
    });
  }

  function stopCurrentAudio() {
    if (currentAudio) { currentAudio.pause(); currentAudio.currentTime=0; }
    if (rafId) cancelAnimationFrame(rafId);
    currentAudio = null;
    currentTrackId = null;
    updatePlayButtons();
  }

  function updatePlayButtons() {
    results.querySelectorAll('.music-card').forEach(card => {
      const btn = card.querySelector('.play-btn');
      btn.textContent = card.dataset.trackid === currentTrackId && currentAudio && !currentAudio.paused ? '❚❚' : '►';
    });
  }

  function startProgressUpdater(audio, bar) {
    function raf(){
      const pct = (audio.currentTime / audio.duration) * 100;
      bar.style.width = pct+'%';
      rafId=requestAnimationFrame(raf);
    }
    if (rafId) cancelAnimationFrame(rafId);
    raf();
  }

  function saveComment(trackId, comment) {
    const key='comments_'+trackId;
    const arr=JSON.parse(localStorage.getItem(key)||'[]');
    arr.unshift(comment);
    localStorage.setItem(key, JSON.stringify(arr));
  }

  function loadComments(trackId, container){
    const arr=JSON.parse(localStorage.getItem('comments_'+trackId)||'[]');
    if(!arr.length){ container.innerHTML='<div class="no-comments">Sé el primero en comentar</div>'; return; }
    container.innerHTML=arr.map(c=>`<div class="comment"><strong>${c.name}</strong><div>${c.text}</div></div>`).join('');
  }

  // búsqueda inicial
  searchAndRender('SM mc.7');
});
