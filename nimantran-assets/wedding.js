const hotel = {
  name: 'Delite Sarovar Portico',
  address: 'Plot No. 17–18, Neelam Bata Road, AC Nagar, New Industrial Township, Faridabad, Haryana 121001',
  map: 'https://maps.app.goo.gl/Hc4TM2345s1sSKup9?g_st=ic'
};

const weddingVenue = {
  name: 'The Swaram by SK',
  address: 'Plot No. 23, Riwajpur, opposite Puri Aman Villa, Sector 89, Faridabad, Haryana 121002',
  map: 'https://maps.app.goo.gl/ub3n2jbe5FNJ97rd9?g_st=ic'
};

const baraatDeparture = '2027-01-18T17:15:00+05:30';

const celebrations = [
  {
    kind: 'sangeet',
    title: 'Ring Ceremony & Cocktail Night',
    local: 'सगाई',
    start: '2027-01-17T19:00:00+05:30',
    blurb: 'Join us for the ring ceremony and a celebration with family and friends.',
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map
  },
  {
    kind: 'haldi',
    title: 'Haldi followed by lunch',
    local: 'हल्दी',
    start: '2027-01-18T11:15:00+05:30',
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map
  },
  {
    kind: 'mandap',
    title: 'Sehrabandi',
    start: '2027-01-18T16:15:00+05:30',
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map
  },
  {
    kind: 'baraat',
    title: 'Baraat departure',
    start: baraatDeparture,
    venue: hotel.name,
    place: hotel.address,
    map: hotel.map,
    note: '(Baraat arrival around 7:00 PM at The Swaram by SK)'
  },
  {
    kind: 'mandap',
    title: 'Jai Mala',
    start: '2027-01-18T20:15:00+05:30',
    venue: weddingVenue.name,
    place: weddingVenue.address,
    map: weddingVenue.map
  },
  {
    kind: 'vows',
    title: 'Laavan',
    start: '2027-01-18T21:15:00+05:30',
    timeLabel: 'taaron ke chhaon mai',
    venue: weddingVenue.name,
    place: weddingVenue.address,
    map: weddingVenue.map
  }
];

const groomParents = 'Son of Mrs. Rashmi Arora & Mr. Rajiv Arora';
const groomGrandparents = 'Grandson of Late Kewal Krishan & Late Promila Arora';

const familyWishes = [
  'Malhotra family',
  'Suneja family',
  'Bhatia family',
  'Khanna family'
];

const essentials = [
  {
    icon: 'stay',
    title: 'Guest accommodation',
    text: 'Guests will stay at Delite Sarovar Portico, Faridabad. The Ring Ceremony & Cocktail Night, Haldi and Sehrabandi will take place there.'
  },
  {
    icon: 'gift',
    title: 'With best compliments from',
    text: familyWishes.map((name) => `• ${name}`).join('\n')
  }
];

export const invitationTitle = 'Aditya Arora & Umang Goyal · Wedding Invitation';
export const invitationDescription = 'Wedding invitation for Aditya Arora and Umang Goyal in Faridabad, 17–18 January 2027.';
export const weddingDayDescription = 'Wedding invitation for Aditya Arora and Umang Goyal in Faridabad on 18 January 2027.';

export function weddingFor(source, { weddingDayOnly = false } = {}) {
  const separateElders = source.theme === 'himadri' || source.theme === 'lifafa';
  const family = separateElders ? { parents: groomParents, elders: groomGrandparents }
    : { parents: groomParents + '\n' + groomGrandparents };
  const { hi, tr, rsvp, ...design } = source;

  return {
    ...design,
    ...(design.theme === 'himadri' ? { music: 'royal' } : {}),
    slug: 'aditya-arora-umang-goyal-' + design.theme + (weddingDayOnly ? '-wedding-day' : ''),
    langs: design.langs ?? ['en', 'hi'],
    order: 'groom-first',
    groom: { name: 'Aditya', full: 'Aditya Arora', ...family },
    bride: { name: 'Umang', full: 'Umang Goyal', parents: 'Daughter of Mrs. Gunjan Goyal & Mr. Ravi Goyal' },
    city: 'Faridabad',
    region: 'Haryana',
    hashtag: '#AdityaWedsUmang',
    countdownTo: baraatDeparture,
    shloka: '॥ श्री गणेशाय नमः ॥',
    shlokaMeaning: 'With the blessings of Shri Ganesha',
    invitation: 'With the blessings of our elders, we request the pleasure of your company at our wedding.',
    hosts: 'The Arora & Goyal families',
    ceremonies: weddingDayOnly
      ? celebrations.filter(({ start }) => start.slice(0, 10) === baraatDeparture.slice(0, 10))
      : celebrations,
    essentials: weddingDayOnly ? essentials.filter(({ icon }) => icon !== 'stay') : essentials,
    story: [],
    custom: {
      ...design.custom,
      engagement: false,
      hideEssentials: false,
      ...(design.theme === 'himadri' ? { showElders: true, mainCeremonyKind: 'vows' } : {}),
      ...(weddingDayOnly ? { calendarLegend: 'Circled: the wedding day.' } : {}),
    },
    blessingsOnly: true
  };
}
