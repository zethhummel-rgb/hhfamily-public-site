// The weekend examples run entirely on the page. They never touch a household.
const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));

function buttons(selector, handler) {
  all(selector).forEach((button, index) => {
    button.addEventListener('click', () => handler(index, button));
  });
}

function selectButton(selector, index) {
  all(selector).forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

const fromApp = new URLSearchParams(location.search).get('from') === 'app';
if (fromApp) {
  one('[data-app-return]').textContent = 'Return to app';
  document.body.classList.add('from-app');
}

// Show signup in the header once the main button has scrolled away.
const heroAction = one('.hero .cta');
const header = one('header');
function updateNavigation() {
  document.body.classList.toggle('scrolled', heroAction.getBoundingClientRect().bottom <= header.offsetHeight);
}
window.addEventListener('scroll', updateNavigation, {passive: true});
window.addEventListener('resize', updateNavigation);
window.addEventListener('pageshow', updateNavigation);
updateNavigation();

const meals = [
  ['Pizza dough', 'Basil', 'Mozzarella'],
  ['Tortillas', 'Tomatoes', 'Salsa'],
  ['Milk', 'Eggs', 'Blueberries']
];
const selectedIngredients = new Set();
let currentMeal = 0;

function showMeal(index) {
  currentMeal = index;
  selectButton('[data-menu]', index);
  const [first, second, ingredient] = meals[index];
  const selected = selectedIngredients.has(index);
  one('#need').textContent = 'the ' + ingredient.toLowerCase() + '?';
  all('.mini').forEach(phone => {
    const rows = phone.querySelectorAll('.gro');
    rows[0].lastChild.nodeValue = first;
    rows[1].lastChild.nodeValue = second;
  });
  const action = one('.add-ingredient');
  action.querySelector('span').textContent = ingredient;
  action.setAttribute('aria-pressed', String(selected));
  action.querySelector('use').setAttribute('href', selected ? '#ok' : '#plus');
  one('.grow').lastChild.nodeValue = ingredient;
  one('.demo').classList.toggle('done', selected);
  one('.caption span').textContent = selected ? 'On both lists! Tap again to undo.' : 'Tap + ' + ingredient;
}
buttons('[data-menu]', showMeal);
one('.add-ingredient').addEventListener('click', () => {
  if (selectedIngredients.has(currentMeal)) selectedIngredients.delete(currentMeal);
  else selectedIngredients.add(currentMeal);
  showMeal(currentMeal);
});

const weekend = [
  [['4:30 p.m.', 'Pick up groceries', 'Sam · Market Street'], ['5:30 p.m.', 'Homemade pizza', 'Everyone · Home']],
  [['10:00 a.m.', 'Hockey practice', 'Riley · Maple Rink'], ['2:00 p.m.', 'Library stop', 'Sam · Maple Library']],
  [['9:00 a.m.', 'Berry pancakes', 'Alex · Home'], ['6:00 p.m.', 'Sunday supper', 'Everyone · Alex’s place']]
];

buttons('[data-day]', index => {
  selectButton('[data-day]', index);
  all('#daylist .eventRow').forEach((row, i) => {
    const [time, plan, who] = weekend[index][i];
    row.querySelector('time').textContent = time;
    row.querySelector('strong').textContent = plan;
    row.querySelector('small').textContent = who;
  });
});

buttons('#jobs button', (_, button) => {
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  const done = all('#jobs button[aria-pressed=true]').length;
  one('.progress i').style.width = done * 50 + '%';
  one('#jobstate').textContent = done === 2 ? 'All set for the rink!' : done + ' of 2 done';
});

buttons('[data-reply]', index => {
  selectButton('[data-reply]', index);
  one('#response').textContent = ['Going', 'Maybe', 'Can’t make it'][index];
  one('#response').classList.add('responded');
});

const screens = all('#screenstack img');
const tints = ['#e1ecdf', '#e1e9ee', '#f5e6cd', '#ece5da', '#e6ead6', '#e8e3f2'];
let current = 0;
function showScreen(index) {
  current = (index + screens.length) % screens.length;
  selectButton('[data-tab]', current);
  one('#inside').style.setProperty('--tint', tints[current]);
  screens.forEach((img, i) => img.setAttribute('aria-hidden', String(current !== i)));
  const name = all('[data-tab]')[current].textContent;
  one('#progresslabel').textContent = name + ' · ' + (current + 1) + ' of ' + screens.length;
}
buttons('[data-tab]', showScreen);
buttons('[data-turn]', (_, button) => showScreen(current + Number(button.dataset.turn)));
showScreen(0);

const frame = one('.screenframe');
let start;
frame.addEventListener('pointerdown', event => {
  if (!event.isPrimary) return;
  start = event.clientX;
  frame.setPointerCapture(event.pointerId);
});
frame.addEventListener('pointerup', event => {
  if (event.isPrimary && start != null && Math.abs(start - event.clientX) > 32) {
    showScreen(current + (start > event.clientX ? 1 : -1));
  }
  start = null;
});
frame.addEventListener('pointercancel', () => { start = null; });

if ('IntersectionObserver' in window) {
  const photos = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('now');
      photos.unobserve(entry.target);
    }
  }, {threshold: .1});
  all('#google, #guests').forEach(section => photos.observe(section));
}
