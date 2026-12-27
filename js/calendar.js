function addDescription(target, description) {
  if (!/<a /i.test(description)) {
    description = description.replace(/https?:\/\/[^\s<"]+/g, '<a href="$&">$&</a>');
  }
  copyNodes(new DOMParser().parseFromString(description, 'text/html').body, target);
}

function copyNodes(from, to) {
  from.childNodes.forEach(function (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      to.append(node.textContent);
    } else if (node.nodeName === 'BR') {
      to.append(document.createElement('br'));
    } else if (node.nodeName === 'A' && /^https?:/.test(node.href)) {
      const link = document.createElement('a');
      const label = document.createElement('span');
      link.href = node.href;
      link.target = '_blank';
      link.className = 'btn tertiary';
      copyNodes(node, label);
      link.append(label);
      to.append(link);
    } else {
      copyNodes(node, to);
    }
  });
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC'
});

function addDates(event) {
  const lastDay = new Date(event.end);
  lastDay.setUTCDate(lastDay.getUTCDate() - 1);
  return { ...event, dates: dateFormat.formatRange(new Date(event.start), lastDay) };
}

function showDetails({ event }) {
  const { dates, location, description } = event.extendedProps;
  const when = document.createElement('div');
  const name = document.createElement('h3');
  const place = document.createElement('p');
  const info = document.createElement('p');
  when.textContent = dates;
  name.textContent = event.title;
  place.textContent = location;
  info.className = 'event-description';
  addDescription(info, description || '');
  const buttons = [...info.querySelectorAll('a')];
  buttons.forEach((button) => button.remove());
  while (info.lastChild?.nodeName === 'BR') info.lastChild.remove();
  const dialog = document.getElementById('event-details');
  dialog.replaceChildren(dialog.querySelector('form'), ...[when, name, place, info, ...buttons].filter((node) => node.textContent.trim()));
  dialog.showModal();
}

const phone = matchMedia('(max-width: 767px)');
const getView = () => phone.matches ? 'listMonth' : 'dayGridMonth';

const calendar = new FullCalendar.Calendar(document.getElementById('calendar'), {
  events: 'https://raw.githubusercontent.com/PokemonRescue/PokemonRescue.github.io/events/events.json',
  eventDataTransform: addDates,
  initialView: getView(),
  validRange: { start: new Date().toLocaleDateString('en-CA').slice(0, 7) + '-01', end: '2027-03-01' },
  headerToolbar: { left: 'prev', center: 'title', right: 'next' },
  height: 'auto',
  displayEventTime: false,
  eventInteractive: true,
  eventClick: showDetails
});

calendar.render();
phone.addEventListener('change', () => calendar.changeView(getView()));