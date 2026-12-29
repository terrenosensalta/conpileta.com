// Avisos del grupo público. Los importes conservan la unidad indicada en cada publicación.
const groupListings = [
  {
    name: 'Casa Ola', location: 'Las Vertientes, Vaqueros',
    price: 'Desde $150.000 por noche',
    description: 'Hasta 7 personas. Pileta privada, parrilla, aire acondicionado, Wi-Fi, TV, cocina equipada, lavarropas y estacionamiento. Incluye ropa de cama y toallas. Estadía mínima de 2 noches.',
    folder: 'casa-ola', photos: [1, 2, 3, 4], phone: '5492974259417', post: '2656448234874057'
  },
  {
    name: 'Casa con pileta en San Lorenzo', location: 'San Lorenzo, Salta',
    price: 'Consultar precio',
    description: 'Alquiler temporario con capacidad para dormir 13 personas. Pileta con solárium, dos baños y quincho con parrillero.',
    folder: 'san-lorenzo', photos: [1, 2, 3, 4], phone: '5493875049772', post: '2710001629518717'
  },
  {
    name: 'Cabaña en Vía Aurelia', location: 'Vía Aurelia, Salta',
    price: 'Consultar precio · el aviso indica $150 por día',
    description: 'Dormitorio con cama matrimonial y cama de plaza y media, cocina equipada, baño con ducha, salón de 12 × 6 m y pileta de 4 × 5 m. El aviso indica que la limpieza se cobra si no se entrega limpio.',
    folder: 'via-aurelia', photos: [4, 5, 1, 2, 3], phone: '5493876057897', post: '2713063075879239'
  },
  {
    name: 'Ryokan Quincho con Pileta', location: 'San José de los Cerrillos, Salta',
    price: '$75.000 · modalidad a confirmar',
    description: 'Espacio con quincho y pileta en Cerrillos. Consultá la capacidad, los horarios y qué incluye la tarifa.',
    folder: 'ryokan', photos: [1], phone: '5493875216642', post: '2710031999515680'
  }
];

// Los avisos se muestran como consultas: el grupo no confirma disponibilidad por hora.
const GROUP_CATALOG = groupListings.map((item, index) => ({
  id: 'group-' + item.folder,
  title: item.name,
  location: item.location,
  description: item.description,
  priceLabel: item.price,
  inquiryOnly: true,
  maxCapacity: [7, 13, null, null][index],
  type: index === 3 ? 'Pileta + Quincho' : 'Casa Completa',
  categories: index < 2 ? ['Con Parrilla'] : [],
  lat: [-24.711, -24.7319, null, -24.906][index],
  lng: [-65.411, -65.4704, null, -65.485][index],
  photosHost: item.photos.map(n => './assets/listings/' + item.folder + '/' + n + '.jpg'),
  phone: item.phone,
  source: 'https://www.facebook.com/groups/1302440396941521/posts/' + item.post + '/',
  zoneKeywords: [item.location],
  rating: 0,
  reviewsCount: 0
}));

function createGroupCard(p) {
  const index = state.carouselIndex[p.id] || 0;
  return `<article id="card-${p.id}" class="property-card group bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md overflow-hidden flex flex-col">
    <div class="relative aspect-[4/3] bg-slate-100 overflow-hidden cursor-pointer" onclick="navigateTo('detalle','${p.id}')">
      <img src="${p.photosHost[index % p.photosHost.length]}" alt="${p.title}" loading="lazy" class="w-full h-full object-cover" />
      <span class="absolute top-3 left-3 bg-white text-[#1E2B6B] rounded-full px-3 py-1 text-xs font-bold">Nuevo</span>
      <button onclick="event.stopPropagation();toggleFavorite('${p.id}')" class="absolute top-3 right-3 bg-white rounded-full w-9 h-9 flex items-center justify-center" aria-label="Favoritos"><i data-lucide="heart" class="w-4 h-4 ${state.favorites.includes(p.id) ? 'fill-red-500 text-red-500' : ''}"></i></button>
      ${p.photosHost.length > 1 ? `<button onclick="event.stopPropagation();cycleCardPhoto('${p.id}',-1)" class="absolute left-2 top-1/2 bg-white rounded-full w-8 h-8" aria-label="Foto anterior">‹</button><button onclick="event.stopPropagation();cycleCardPhoto('${p.id}',1)" class="absolute right-2 top-1/2 bg-white rounded-full w-8 h-8" aria-label="Foto siguiente">›</button>` : ''}
    </div>
    <div class="p-4 cursor-pointer flex-1" onclick="navigateTo('detalle','${p.id}')">
      <p class="text-xs font-bold text-[#0EA5E9]">${p.location}</p>
      <h3 class="mt-1 text-base font-extrabold text-[#1E2B6B]">${p.title}</h3>
      <p class="mt-2 text-sm text-slate-600">${p.description}</p>
      <p class="mt-3 pt-3 border-t border-slate-100 font-bold text-[#1E2B6B]">${p.priceLabel}</p>
      <span class="text-xs font-bold text-[#0EA5E9]">Ver espacio →</span>
    </div></article>`;
}

function renderGroupDetail(p) {
  const container = document.getElementById('detail-content');
  container.innerHTML = `<button onclick="navigateTo('explorar')" class="mb-4 font-bold text-[#1E2B6B]">← Volver a explorar</button>
    <div class="bg-white rounded-2xl overflow-hidden border border-slate-100">
      <img id="group-detail-photo" src="${p.photosHost[0]}" alt="${p.title}" class="w-full max-h-[480px] object-cover" />
      <div class="flex gap-2 p-3 overflow-x-auto">${p.photosHost.map((src, i) => `<button onclick="document.getElementById('group-detail-photo').src=GROUP_CATALOG.find(p=>p.id==='${p.id}').photosHost[${i}]" aria-label="Ver foto ${i + 1}"><img src="${src}" alt="" class="w-16 h-12 object-cover rounded-lg" /></button>`).join('')}</div>
      <div class="p-5"><p class="text-sm font-bold text-[#0EA5E9]">${p.location} · Nuevo</p>
      <h1 class="text-2xl font-extrabold text-[#1E2B6B]">${p.title}</h1>
      <p class="mt-3 text-slate-600">${p.description}</p><p class="mt-4 font-bold text-[#1E2B6B]">${p.priceLabel}</p>
      <div class="mt-4 flex flex-wrap gap-3"><a class="bg-[#1E2B6B] text-white px-4 py-3 rounded-xl font-bold" href="https://wa.me/${p.phone}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
      <a class="text-[#1E2B6B] px-4 py-3 font-bold" href="${p.source}" target="_blank" rel="noopener noreferrer">Ver anuncio original</a></div>
      <p class="mt-3 text-xs text-slate-500">Confirmá precio y disponibilidad con el anunciante.</p></div>
    </div>`;
  refreshIcons();
}
