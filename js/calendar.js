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

function showOnce(event) {
  const today = new Date().toLocaleDateString('en-CA');
  const lastDay = new Date(event.end);
  lastDay.setUTCDate(lastDay.getUTCDate() - 1);
  const ongoing = event.start < today && event.end > today;
  return {
    ...event,
    start: ongoing ? today : event.start,
    end: null,
    dates: dateFormat.formatRange(new Date(event.start), lastDay)
  };
}

new FullCalendar.Calendar(document.getElementById('calendar'), {
  events: 'https://raw.githubusercontent.com/PokemonRescue/PokemonRescue.github.io/events/events.json',
  eventDataTransform: showOnce,
  initialView: 'list',
  duration: { months: 6 },
  dateAlignment: 'day',
  headerToolbar: false,
  height: 'auto',
  displayEventTime: false,
  listDayFormat: false,
  listDayAltFormat: false,
  listItemEventClass: 'event-day',
  noEventsContent: {
    html: '<div class="no-events"><h3>Stay Tuned</h3><p>There are no events scheduled just yet, but we are always looking for more places to help players bring their Pokémon home!</p></div>'
  },
  eventContent: function ({ event }) {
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
    return { domNodes: [when, name, place, info, ...buttons].filter((node) => node.textContent.trim()) };
  }
}).render();