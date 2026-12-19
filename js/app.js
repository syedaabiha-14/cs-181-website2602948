// Bloom & Petals: navigation, flower cards, form, and saved theme
document.addEventListener('DOMContentLoaded', () => {
  // Mobile navigation menu
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.main-nav');
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Dark mode saved in localStorage
  const themeButton = document.querySelector('.theme-toggle');
  const savedTheme = localStorage.getItem('bloom-theme');
  if (savedTheme === 'dark') document.body.classList.add('dark');
  if (themeButton) {
    themeButton.textContent = document.body.classList.contains('dark') ? '☀' : '☾';
    themeButton.addEventListener('click', () => {
      document.body.classList.toggle('dark');
      const dark = document.body.classList.contains('dark');
      localStorage.setItem('bloom-theme', dark ? 'dark' : 'light');
      themeButton.textContent = dark ? '☀' : '☾';
    });
  }

  // Load flower information from our local JSON file
  async function loadFlowers() {
    try {
      const response = await fetch('data/items.json');
      if (!response.ok) throw new Error('Could not load flower data');
      const flowers = await response.json();
      const gallery = document.querySelector('#flower-list');
      const featured = document.querySelector('#featured-list');
      const search = document.querySelector('#flower-search');
      const filter = document.querySelector('#flower-filter');

      function makeCard(flower) {
        const article = document.createElement('article');
        article.className = 'flower-card';
        const image = document.createElement('img');
        image.src = flower.image;
        image.alt = flower.alt;
        image.loading = 'lazy';
        const info = document.createElement('div');
        info.className = 'flower-info';
        const heading = document.createElement('h3');
        heading.textContent = flower.name;
        const description = document.createElement('p');
        description.textContent = flower.description;
        const price = document.createElement('p');
        price.className = 'price';
        price.textContent = `Rs. ${flower.price.toLocaleString('en-PK')}`;
        info.append(heading, description, price);
        article.append(image, info);
        return article;
      }

      function showFlowers(list, container) {
        if (!container) return;
        container.replaceChildren();
        if (list.length === 0) {
          const empty = document.createElement('p');
          empty.textContent = 'No flowers found. Try another search.';
          container.append(empty);
          return;
        }
        list.forEach(flower => container.append(makeCard(flower)));
      }

      if (gallery) {
        const updateGallery = () => {
          const term = search.value.trim().toLowerCase();
          const category = filter.value;
          const matching = flowers.filter(flower =>
            (flower.name.toLowerCase().includes(term) || flower.description.toLowerCase().includes(term)) &&
            (category === 'all' || flower.category === category)
          );
          showFlowers(matching, gallery);
        };
        search.addEventListener('input', updateGallery);
        filter.addEventListener('change', updateGallery);
        updateGallery();
      }
      if (featured) showFlowers(flowers.slice(0, 3), featured);
    } catch (error) {
      document.querySelectorAll('#flower-list, #featured-list').forEach(container => {
        container.textContent = 'Flower collection is temporarily unavailable. Please try again.';
      });
      console.error(error);
    }
  }
  loadFlowers();

  // BOM feature: show the current year in the footer
  document.querySelectorAll('.site-footer').forEach(footer => {
    const year = new Date().getFullYear();
    const yearLine = footer.querySelector('.footer-year');
    if (yearLine) yearLine.textContent = `© ${year} Bloom & Petals`;
  });

  // Simple client-side contact form validation
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', event => {
      event.preventDefault();
      const name = document.querySelector('#name').value.trim();
      const email = document.querySelector('#email').value.trim();
      const occasion = document.querySelector('#occasion').value;
      const message = document.querySelector('#message').value.trim();
      const output = document.querySelector('#form-message');
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (name.length < 2 || !emailPattern.test(email) || !occasion || message.length < 10) {
        output.textContent = 'Please complete all required fields correctly.';
        output.style.color = '#b04455';
        return;
      }
      output.textContent = `Thank you, ${name}! Your message has been checked successfully.`;
      output.style.color = '#38734a';
      contactForm.reset();
    });
  }
});
