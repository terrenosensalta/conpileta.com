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

function renderGroupListings() {
  const grid = document.getElementById('group-listings-grid');
  if (!grid) return;
  for (const listing of groupListings) {
    const card = document.createElement('article');
    card.className = 'group-listing-card';
    const photo = document.createElement('img');
    const photoPath = n => './assets/listings/' + listing.folder + '/' + n + '.jpg';
    photo.src = photoPath(listing.photos[0]);
    photo.alt = listing.name;
    photo.loading = 'lazy';
    photo.className = 'group-listing-cover';
    const body = document.createElement('div');
    body.className = 'group-listing-body';
    const location = document.createElement('p');
    location.className = 'group-listing-location';
    location.textContent = listing.location;
    const title = document.createElement('h3');
    title.textContent = listing.name;
    const price = document.createElement('p');
    price.className = 'group-listing-price';
    price.textContent = listing.price;
    const description = document.createElement('p');
    description.className = 'group-listing-description';
    description.textContent = listing.description;
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Ver fotos';
    details.append(summary);
    const thumbs = document.createElement('div');
    thumbs.className = 'group-listing-thumbs';
    for (const n of listing.photos) {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', 'Mostrar foto ' + n + ' de ' + listing.name);
      const thumb = document.createElement('img');
      thumb.src = photoPath(n);
      thumb.alt = '';
      thumb.loading = 'lazy';
      button.append(thumb);
      button.onclick = () => { photo.src = photoPath(n); };
      thumbs.append(button);
    }
    details.append(thumbs);
    const actions = document.createElement('div');
    actions.className = 'group-listing-actions';
    const contact = document.createElement('a');
    contact.href = 'https://wa.me/' + listing.phone;
    contact.target = '_blank';
    contact.rel = 'noopener noreferrer';
    contact.textContent = 'Consultar por WhatsApp';
    const source = document.createElement('a');
    source.href = 'https://www.facebook.com/groups/1302440396941521/posts/' + listing.post + '/';
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = 'Ver anuncio original';
    actions.append(contact, source);
    body.append(location, title, price, description, details, actions);
    card.append(photo, body);
    grid.append(card);
  }
}
document.addEventListener('DOMContentLoaded', renderGroupListings);
