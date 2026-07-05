
const $ = (sel, root=document) => root.querySelector(sel);
const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

const state = { tab:'all', query:'', country:'', genre:'', rating:0, year:2000 };

function genres(){
  return [...new Set(JADFLIX_ITEMS.flatMap(i=>i.genre))].sort();
}
function countries(){
  return [...new Set(JADFLIX_ITEMS.map(i=>i.country))].sort();
}
function byId(id){ return JADFLIX_ITEMS.find(i=>i.id===id); }

function posterBg(item){ return `url("${item.poster}")`; }

function setHero(){
  const featured = byId('2020') || JADFLIX_ITEMS[0];
  const hero = $('#hero');
  hero.style.setProperty('--hero-bg', posterBg(featured));
  $('#heroTitle').textContent = featured.title_ar;
  $('#heroKicker').textContent = 'الأكثر مشاهدة اليوم';
  $('#heroSummary').textContent = featured.summary;
  $('#heroMeta').innerHTML = `
    <span class="pill">⭐ ${featured.rating}</span>
    <span class="pill">${featured.year}</span>
    <span class="pill">${featured.country}</span>
    <span class="pill">${featured.seasons}</span>
    <span class="pill">${featured.duration}</span>`;
  $('#heroWatch').href = featured.watch_url;
  $('#heroMore').onclick = () => openModal(featured.id);
}

function card(item, top=false){
  return `<article class="card" onclick="openModal('${item.id}')">
    ${top ? `<span class="badge-top">TOP ${item.rank}</span>` : ''}
    <img class="poster" src="${item.poster}" alt="${item.title_ar}">
    <div class="card-info">
      <div class="card-title">${item.title_ar}</div>
      <div class="card-sub">${item.year} · ⭐ ${item.rating} · ${item.country}</div>
    </div>
  </article>`;
}

function tableRow(item){
  return `<tr>
    <td>${item.rank}</td>
    <td><b>${item.title_ar}</b><small>${item.title_en}</small></td>
    <td>${item.year}</td>
    <td>${item.type === 'series' ? 'مسلسل' : 'فيلم'}</td>
    <td>${item.country}</td>
    <td>${item.genre.join('، ')}</td>
    <td>⭐ ${item.rating}</td>
    <td>${item.seasons}</td>
    <td>${item.duration}</td>
    <td>${item.cast}</td>
    <td><a class="watch-link" target="_blank" rel="noopener" href="${item.watch_url}">مشاهدة الآن</a></td>
  </tr>`;
}

function filtered(){
  return JADFLIX_ITEMS.filter(i => {
    const q = state.query.trim().toLowerCase();
    const text = `${i.title_ar} ${i.title_en} ${i.country} ${i.genre.join(' ')} ${i.cast}`.toLowerCase();
    return (state.tab==='all' || i.type===state.tab)
      && (!q || text.includes(q))
      && (!state.country || i.country===state.country)
      && (!state.genre || i.genre.includes(state.genre))
      && (i.rating >= state.rating)
      && (i.year >= state.year);
  });
}

function render(){
  const items = filtered().sort((a,b)=> a.rank - b.rank);
  $('#grid').innerHTML = items.map(i=>card(i,true)).join('') || `<p class="muted">لا توجد نتائج.</p>`;
  $('#tableBody').innerHTML = items.map(tableRow).join('');
  $('#count').textContent = `${items.length} عمل`;
}

function renderSections(){
  const topSeries = JADFLIX_ITEMS.filter(i=>i.type==='series').sort((a,b)=>a.rank-b.rank).slice(0,12);
  const topMovies = JADFLIX_ITEMS.filter(i=>i.type==='movie').sort((a,b)=>a.rank-b.rank).slice(0,12);
  const highRated = [...JADFLIX_ITEMS].sort((a,b)=>b.rating-a.rating).slice(0,12);
  $('#topSeries').innerHTML = topSeries.map(i=>card(i,true)).join('');
  $('#topMovies').innerHTML = topMovies.map(i=>card(i,true)).join('');
  $('#highRated').innerHTML = highRated.map(i=>card(i,false)).join('');
}

function setupFilters(){
  $('#countryFilter').innerHTML = `<option value="">كل الدول</option>` + countries().map(c=>`<option value="${c}">${c}</option>`).join('');
  $('#genreFilter').innerHTML = `<option value="">كل الأنواع</option>` + genres().map(g=>`<option value="${g}">${g}</option>`).join('');

  $('#searchInput').addEventListener('input', e => { state.query = e.target.value; render(); });
  $('#countryFilter').addEventListener('change', e => { state.country = e.target.value; render(); });
  $('#genreFilter').addEventListener('change', e => { state.genre = e.target.value; render(); });
  $('#ratingFilter').addEventListener('change', e => { state.rating = Number(e.target.value); render(); });
  $('#yearFilter').addEventListener('change', e => { state.year = Number(e.target.value); render(); });

  $$('.nav button').forEach(btn => btn.addEventListener('click', () => {
    $$('.nav button').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    state.tab = btn.dataset.tab;
    render();
    document.getElementById('browse').scrollIntoView({behavior:'smooth'});
  }));
}

function openModal(id){
  const item = byId(id);
  if(!item) return;
  const modal = $('#modal');
  $('.modal-hero', modal).style.setProperty('--modal-bg', posterBg(item));
  $('#modalTitle').textContent = item.title_ar;
  $('#modalEn').textContent = item.title_en;
  $('#modalMeta').innerHTML = `
    <span class="pill">⭐ ${item.rating}</span>
    <span class="pill">${item.year}</span>
    <span class="pill">${item.type === 'series' ? 'مسلسل' : 'فيلم'}</span>
    <span class="pill">${item.country}</span>
    <span class="pill">${item.seasons}</span>
    <span class="pill">${item.duration}</span>`;
  $('#modalSummary').textContent = item.summary;
  $('#modalCast').textContent = item.cast;
  $('#modalGenres').textContent = item.genre.join('، ');
  $('#modalWatch').href = item.watch_url;
  $('#modalTrailer').href = item.trailer_url;
  $('#modalSearch').href = item.search_url;
  modal.classList.add('open');
}

function closeModal(){ $('#modal').classList.remove('open'); }
window.openModal = openModal;
window.closeModal = closeModal;

document.addEventListener('keydown', e => { if(e.key==='Escape') closeModal(); });

document.addEventListener('DOMContentLoaded', () => {
  setHero();
  renderSections();
  setupFilters();
  render();
});
