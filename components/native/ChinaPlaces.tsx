const places = {
  mutianyu: {
    location: 'Beijing · Huairou District', name: 'The Great Wall at Mutianyu',
    alt: 'Stone battlements following the mountain ridge at Mutianyu',
    text: 'From one watchtower you can trace the wall as it climbs to the next. Mutianyu makes a day trip from Beijing: take the cable car up if you’d rather save your legs for the walk along the ramparts.',
    title: 'Great Wall at Mutianyu', file: 'Great_Wall_at_Mutianyu.jpg', author: 'J. Samuel Burner',
  },
  warriors: {
    location: 'Xi’an · Shaanxi', name: 'The Terracotta Warriors',
    alt: 'Ranks of terracotta soldiers in the excavated trenches of Pit 1 near Xi’an',
    text: 'Look along the ranks in Pit 1, then pick out a single soldier’s hairstyle or armour. The roofed excavation halls make this an outing for a rainy day, with room in the evening to return to Xi’an for noodles.',
    title: 'Terracotta Army – Pit 1, Xi’an, China', file: "Terracotta_Army_-_Pit_1,_Xi'an,_China_(14148051222).jpg", author: 'Joe Hart',
  },
  'li-river': {
    location: 'Yangshuo · Guangxi', name: 'The Li River at Xingping',
    alt: 'Steep limestone peaks lining the Li River at Xingping',
    text: 'At Xingping the river bends between limestone towers, opening up a different view around each bend. Stay in nearby Yangshuo if you want a morning on the riverbank without committing a whole day to the cruise from Guilin.',
    title: 'Li River at Xingping 1', file: 'Li_River_at_Xingping_1.jpg', author: 'ChinaTravelSavvy.Com',
  },
} as const;

export function Place({ id }: { id: keyof typeof places }) {
  const p = places[id];
  return <article className="home-place ss-switcher" id={id}>
    <img src={`/places/${id}.webp`} width={736} height={384} alt={p.alt} />
    <div className="place-notes">
      <p className="place-location">{p.location}</p>
      <h2>{p.name}</h2>
      <p>{p.text}</p>
      {id === 'mutianyu' && <a href="/itineraries/10-day-china-itinerary/#day-by-day">Fit a Great Wall day into the 10-day itinerary</a>}
    </div>
  </article>;
}

export function PhotoCredits() {
  return <details className="home-photo-credits"><summary>Photograph credits</summary>
    <p>These photographs are cropped and resized from the originals. Each crop uses the licence shown.</p>
    <ul>{Object.entries(places).map(([id, p]) => <li key={id}>
      <a href={`https://commons.wikimedia.org/wiki/File:${p.file}`}>{p.title}</a> by {id === 'li-river' ? <a href="https://www.chinatravelsavvy.com/">{p.author} – China Travel Guide</a> : p.author}{' · '}
      {id === 'li-river' ? <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> : <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>}
    </li>)}</ul>
  </details>;
}
